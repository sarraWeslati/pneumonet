# PneumoNet Deployment (Google Cloud)

Ce projet est pret pour un deploiement sur Google Cloud Platform avec Cloud Run:
- 1 service backend FastAPI
- 1 service frontend Next.js

## 1. Prerequis

- Compte GCP actif 
- Projet GCP cree
- Facturation active
- gcloud CLI installe et connecte

Commandes de base:

```bash
gcloud auth login
gcloud config set project TON_PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
```

## 2. Variables utiles

```bash
PROJECT_ID="TON_PROJECT_ID"
REGION="europe-west1"
REPO="pneumonet"
BACK_IMAGE="$REGION-docker.pkg.dev/$PROJECT_ID/$REPO/pneumonet-backend:latest"
FRONT_IMAGE="$REGION-docker.pkg.dev/$PROJECT_ID/$REPO/pneumonet-frontend:latest"
```

## 3. Creer Artifact Registry

```bash
gcloud artifacts repositories create $REPO \
	--repository-format=docker \
	--location=$REGION
```

Si le repo existe deja, tu peux ignorer l'erreur.

## 4. Build et deploy backend

Build image backend:

```bash
gcloud builds submit --tag $BACK_IMAGE --file backend/Dockerfile .
```

Deploy backend sur Cloud Run:

```bash
gcloud run deploy pneumonet-backend \
	--image $BACK_IMAGE \
	--region $REGION \
	--platform managed \
	--allow-unauthenticated \
	--cpu 2 \
	--memory 4Gi \
	--timeout 900
```

Recupere l'URL backend:

```bash
BACKEND_URL=$(gcloud run services describe pneumonet-backend --region $REGION --format='value(status.url)')
echo $BACKEND_URL
```

## 5. Build et deploy frontend

Le frontend est construit avec l'URL du backend via cloudbuild.frontend.yaml.

```bash
gcloud builds submit \
	--config cloudbuild.frontend.yaml \
	--substitutions=_FRONT_IMAGE=$FRONT_IMAGE,_API_URL=$BACKEND_URL \
	.
```

Deploy frontend:

```bash
gcloud run deploy pneumonet-frontend \
	--image $FRONT_IMAGE \
	--region $REGION \
	--platform managed \
	--allow-unauthenticated
```

Recupere l'URL frontend:

```bash
FRONTEND_URL=$(gcloud run services describe pneumonet-frontend --region $REGION --format='value(status.url)')
echo $FRONTEND_URL
```

## 6. Autoriser le frontend dans CORS backend

Met a jour le backend avec l'URL frontend:

```bash
gcloud run services update pneumonet-backend \
	--region $REGION \
	--set-env-vars CORS_ORIGINS=$FRONTEND_URL,http://localhost:3000
```

## 7. Couts (recommandation)

- Cloud Run facture a l'usage, bon choix avec un budget de 50$.
- Garde min instances a 0 pour economiser.
- Evite de stocker des assets lourds non necessaires.

## 8. Mise a jour future

Apres changement de code:
- rebuild image backend ou frontend
- redeploy le service concerne

