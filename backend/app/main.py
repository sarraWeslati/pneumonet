import io, base64, numpy as np
import os
import torch, torch.nn as nn, torch.nn.functional as F
import torchvision.models as models, torchvision.transforms as transforms
import cv2
from pathlib import Path
from PIL import Image
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
 
app = FastAPI(title="PneumoNet API")
cors_origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)
 
CLASS_NAMES = ["NORMAL", "PNEUMONIA"]
MODEL_PATH  = Path(__file__).resolve().parent.parent / "models" / "best_model.pth"
MEAN = [0.485, 0.456, 0.406]
STD  = [0.229, 0.224, 0.225]
 
# ── Modèle ────────────────────────────────────────────────────────────────────
class ResNet50Model(nn.Module):
    def __init__(self):
        super().__init__()
        b = models.resnet50(weights=None)
        self.backbone   = nn.Sequential(*list(b.children())[:-1])
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(2048, 512), nn.ReLU(inplace=True),
            nn.Dropout(0.5), nn.Linear(512, 2),
        )
    def forward(self, x):
        return self.classifier(self.backbone(x))
 
# ── Grad-CAM ──────────────────────────────────────────────────────────────────
class GradCAM:
    def __init__(self, model, layer):
        self.model = model
        self.act = self.grad = None
        layer.register_forward_hook(lambda m,i,o: setattr(self,'act',o.detach()))
        layer.register_full_backward_hook(lambda m,gi,go: setattr(self,'grad',go[0].detach()))
    def __call__(self, t, idx):
        self.model.eval()
        t = t.requires_grad_(True)
        logits = self.model(t)
        self.model.zero_grad()
        logits[0, idx].backward()
        pooled = self.grad.cpu().mean(dim=(2,3), keepdim=True)
        cam = (pooled * self.act.cpu()).sum(1).squeeze(0)
        cam = F.relu(cam).numpy()
        cam -= cam.min()
        if cam.max() > 0: cam /= cam.max()
        return cam.astype(np.float32)
 
# ── Chargement ────────────────────────────────────────────────────────────────
model = ResNet50Model()
model.load_state_dict(torch.load(MODEL_PATH, map_location="cpu"))
model.eval()
gcam = GradCAM(model, list(model.backbone.children())[-2][-1].conv3)
tf   = transforms.Compose([
    transforms.Resize((224,224)),
    transforms.ToTensor(),
    transforms.Normalize(MEAN, STD),
])
print("✅ Modèle chargé")
 
# ── Helpers ───────────────────────────────────────────────────────────────────
def to_b64(img: Image.Image) -> str:
    buf = io.BytesIO()
    img.save(buf, "PNG")
    return base64.b64encode(buf.getvalue()).decode()
 
def overlay(img: Image.Image, hm: np.ndarray, alpha=0.45) -> str:
    w, h  = img.size
    hm    = cv2.resize(hm, (w, h))
    col   = cv2.cvtColor(cv2.applyColorMap((hm*255).astype(np.uint8), cv2.COLORMAP_JET), cv2.COLOR_BGR2RGB)
    blend = (alpha*col + (1-alpha)*np.array(img.convert("RGB"))).astype(np.uint8)
    return to_b64(Image.fromarray(blend))
 
# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/")
def root(): return {"status": "ok", "model": "PneumoNet ResNet50"}
 
@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    img    = Image.open(io.BytesIO(await file.read())).convert("RGB")
    tensor = tf(img).unsqueeze(0)
    with torch.no_grad():
        probs = F.softmax(model(tensor), dim=1)
    idx  = probs.argmax(1).item()
    hm   = gcam(tensor.clone(), idx)
    return {
        "class":       CLASS_NAMES[idx],
        "confidence":  round(float(probs[0,idx])*100, 2),
        "normal_prob": round(float(probs[0,0])*100, 2),
        "pneumo_prob": round(float(probs[0,1])*100, 2),
        "original":    to_b64(img.resize((320,320))),
        "overlay":     overlay(img, hm),
    }