"use client"

import { useState, useRef, useCallback, useEffect } from 'react'
 
const API = process.env.NEXT_PUBLIC_API_URL || 'https://pneumonet-backend-239012044921.europe-west1.run.app'
const USERS_KEY = 'pneumonet_users'
const SESSION_KEY = 'pneumonet_session'
 
// ─────────────────────────────────────────────────────────────────────────────
// Composants utilitaires
// ─────────────────────────────────────────────────────────────────────────────
 
function Spinner() {
  return (
    <div style={{
      width: 40, height: 40, borderRadius: '50%',
      border: '3px solid #1e2837',
      borderTopColor: 'var(--accent)',
    }} className="spinning" />
  )
}
 
function StatChip({ label, value, color }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 10, padding: '10px 16px',
      display: 'flex', flexDirection: 'column', gap: 2,
    }}>
      <span style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
        {label}
      </span>
      <span style={{ fontSize: 22, fontWeight: 800, color }} className="mono">
        {value}
      </span>
    </div>
  )
}
 
function ProbBar({ label, value, color, glowVar }) {
  const [width, setWidth] = useState(0)
  useEffect(() => { setTimeout(() => setWidth(value), 100) }, [value])
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', letterSpacing: 1 }}>
          {label}
        </span>
        <span style={{ fontSize: 13, fontWeight: 700, color }} className="mono">
          {value.toFixed(1)}%
        </span>
      </div>
      <div style={{
        height: 8, background: 'var(--border)', borderRadius: 99, overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', width: `${width}%`,
          background: `linear-gradient(90deg, ${color}aa, ${color})`,
          borderRadius: 99,
          boxShadow: `0 0 12px ${color}66`,
          transition: 'width 1s cubic-bezier(.4,0,.2,1)',
        }} />
      </div>
    </div>
  )
}
 
function ResultCard({ cls, confidence }) {
  const isPositive = cls === 'PNEUMONIA'
  const color  = isPositive ? 'var(--red)'   : 'var(--green)'
  const glow   = isPositive ? 'var(--glow-r)': 'var(--glow-g)'
  const icon   = isPositive ? '⚠️' : '✅'
  const border = isPositive ? 'rgba(255,61,87,.3)' : 'rgba(0,230,118,.3)'
 
  return (
    <div className="fade-up" style={{
      background: isPositive ? 'rgba(255,61,87,.06)' : 'rgba(0,230,118,.06)',
      border: `1px solid ${border}`,
      borderRadius: 16,
      padding: '28px 24px',
      textAlign: 'center',
      marginBottom: 20,
      boxShadow: `0 0 40px ${glow}`,
    }}>
      <div style={{ fontSize: 56, marginBottom: 10, lineHeight: 1 }}>{icon}</div>
      <div style={{
        fontSize: 34, fontWeight: 800, color, letterSpacing: -1, marginBottom: 6,
      }}>
        {cls}
      </div>
      <div style={{ fontSize: 13, color: 'var(--muted)' }}>
        Confiance :{' '}
        <span style={{ color: 'var(--text)', fontWeight: 700 }} className="mono">
          {confidence.toFixed(1)}%
        </span>
      </div>
    </div>
  )
}

function AdvicePanel({ cls }) {
  const isPositive = cls === 'PNEUMONIA'
  const title = isPositive
    ? 'Recommandations en cas de suspicion de pneumonie'
    : 'Recommandations après un résultat normal'
  const intro = isPositive
    ? 'L image suggere une anomalie compatible avec une pneumonie. Cette analyse ne remplace pas un avis medical.'
    : 'L image semble normale, mais une interpretation clinique reste indispensable si des symptomes persistent.'
  const tips = isPositive
    ? [
        'Consulte rapidement un medecin ou un service de sante.',
        'Surveille la fievre, l essoufflement et la douleur thoracique.',
        'Hydrate-toi et repose-toi en attendant un avis professionnel.',
        'Appelle les urgences si la respiration devient difficile ou si l etat se degrade.',
      ]
    : [
        'Continue les bonnes habitudes d hygiène et de prevention.',
        'Si toux, fievre ou essoufflement persistent, demande un avis medical.',
        'Reste attentif a toute evolution des symptomes.',
        'Un resultat normal ne suffit pas a exclure tous les problemes respiratoires.',
      ]

  return (
    <div className="glow-card fade-up" style={{ padding: 24, marginTop: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>{title}</h2>
          <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.6 }}>{intro}</p>
        </div>
        <span style={{
          fontSize: 11,
          fontWeight: 700,
          padding: '6px 10px',
          borderRadius: 999,
          border: `1px solid ${isPositive ? 'rgba(255,61,87,.25)' : 'rgba(0,230,118,.25)'}`,
          background: isPositive ? 'rgba(255,61,87,.08)' : 'rgba(0,230,118,.08)',
          color: isPositive ? 'var(--red)' : 'var(--green)',
          whiteSpace: 'nowrap',
        }}>
          {isPositive ? 'Suivi medical recommande' : 'Surveillance simple'}
        </span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 12,
      }}>
        {tips.map((tip) => (
          <div key={tip} style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 14,
            color: 'var(--text)',
            fontSize: 13,
            lineHeight: 1.6,
          }}>
            {tip}
          </div>
        ))}
      </div>
    </div>
  )
}
 
// ─────────────────────────────────────────────────────────────────────────────
// Zone de drop
// ─────────────────────────────────────────────────────────────────────────────
function DropZone({ onFile, preview, filename }) {
  const inputRef  = useRef()
  const [drag, setDrag] = useState(false)
 
  const onDrop = useCallback(e => {
    e.preventDefault(); setDrag(false)
    const f = e.dataTransfer.files[0]
    if (f) onFile(f)
  }, [onFile])
 
  return (
    <div
      onClick={() => inputRef.current.click()}
      onDragOver={e => { e.preventDefault(); setDrag(true) }}
      onDragLeave={() => setDrag(false)}
      onDrop={onDrop}
      style={{
        border: `2px dashed ${drag ? 'var(--accent)' : 'var(--border)'}`,
        borderRadius: 16,
        background: drag ? 'rgba(0,212,255,.04)' : 'var(--surface)',
        cursor: 'pointer',
        minHeight: 300,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        transition: 'all .25s',
        overflow: 'hidden',
        position: 'relative',
        boxShadow: drag ? '0 0 30px var(--glow-a)' : 'none',
      }}
    >
      <input
        ref={inputRef} type="file" accept="image/*"
        style={{ display: 'none' }}
        onChange={e => e.target.files[0] && onFile(e.target.files[0])}
      />
 
      {preview ? (
        <>
          <img src={preview} alt="X-ray"
            style={{ width: '100%', maxHeight: 340, objectFit: 'contain' }} />
          <div style={{
            position: 'absolute', bottom: 12,
            background: 'var(--drop-tag-bg)',
            border: '1px solid var(--border)',
            borderRadius: 8, padding: '4px 12px',
            fontSize: 11, color: 'var(--muted)',
          }} className="mono">
            📄 {filename}
          </div>
        </>
      ) : (
        <>
          {/* Animated X-ray icon */}
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            border: '2px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36,
          }} className="glowing">
            🫁
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>
            Glisse une radio X-Ray ici
          </div>
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>
            PNG · JPG · JPEG
          </div>
          <button style={{
            marginTop: 8,
            background: 'var(--accent)', color: 'var(--on-accent)',
            border: 'none', borderRadius: 10,
            padding: '10px 24px',
            fontFamily: 'Syne, sans-serif',
            fontWeight: 700, fontSize: 13,
            cursor: 'pointer',
            boxShadow: '0 0 20px rgba(0,212,255,.4)',
          }}>
            Choisir un fichier
          </button>
        </>
      )}
    </div>
  )
}
 
// ─────────────────────────────────────────────────────────────────────────────
// Page principale
// ─────────────────────────────────────────────────────────────────────────────
export default function Home() {
  const [theme,    setTheme]    = useState('light')
  const [authMode, setAuthMode] = useState('login')
  const [authUser, setAuthUser] = useState(null)
  const [authError, setAuthError] = useState(null)
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' })
  const [preview,  setPreview]  = useState(null)
  const [filename, setFilename] = useState(null)
  const [result,   setResult]   = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState(null)
  const [apiOk,    setApiOk]    = useState(null)

  useEffect(() => {
    const saved = localStorage.getItem('theme')
    const nextTheme = saved || 'light'
    setTheme(nextTheme)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    const rawSession = localStorage.getItem(SESSION_KEY)
    if (!rawSession) return
    try {
      const session = JSON.parse(rawSession)
      if (session?.email) setAuthUser(session)
    } catch {
      localStorage.removeItem(SESSION_KEY)
    }
  }, [])
 
  // Vérifier que l'API est en ligne
  useEffect(() => {
    fetch(`${API}/`).then(() => setApiOk(true)).catch(() => setApiOk(false))
  }, [])
 
  const handleFile = useCallback(async file => {
    setError(null); setResult(null)
    setFilename(file.name)
    const reader = new FileReader()
    reader.onload = e => setPreview(e.target.result)
    reader.readAsDataURL(file)
 
    setLoading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const res  = await fetch(`${API}/predict`, { method: 'POST', body: form })
      if (!res.ok) throw new Error(`Erreur ${res.status}`)
      setResult(await res.json())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])
 
  const reset = () => {
    setPreview(null); setFilename(null)
    setResult(null);  setError(null)
  }

  const handleAuthSubmit = (e) => {
    e.preventDefault()
    setAuthError(null)

    const email = authForm.email.trim().toLowerCase()
    const password = authForm.password
    const name = authForm.name.trim()

    if (!email || !password) {
      setAuthError('Email et mot de passe obligatoires.')
      return
    }

    let users = []
    try {
      users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
    } catch {
      users = []
    }

    if (authMode === 'register') {
      if (!name) {
        setAuthError('Le nom complet est obligatoire.')
        return
      }
      const exists = users.some((u) => u.email === email)
      if (exists) {
        setAuthError('Un compte existe deja avec cet email.')
        return
      }

      const newUser = { name, email, password }
      users.push(newUser)
      localStorage.setItem(USERS_KEY, JSON.stringify(users))

      const session = { name, email }
      localStorage.setItem(SESSION_KEY, JSON.stringify(session))
      setAuthUser(session)
      setAuthForm({ name: '', email: '', password: '' })
      return
    }

    const user = users.find((u) => u.email === email && u.password === password)
    if (!user) {
      setAuthError('Identifiants invalides. Verifie email et mot de passe.')
      return
    }

    const session = { name: user.name, email: user.email }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    setAuthUser(session)
    setAuthForm({ name: '', email: '', password: '' })
  }

  const logout = () => {
    localStorage.removeItem(SESSION_KEY)
    setAuthUser(null)
    setAuthError(null)
    setAuthForm({ name: '', email: '', password: '' })
    reset()
  }
 
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
 
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: '0 32px', height: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 100,
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 24 }}>🫁</span>
          <span style={{
            fontSize: 20, fontWeight: 800, color: 'var(--accent)',
            letterSpacing: -0.5,
          }}>PneumoNet</span>
          <span style={{
            fontSize: 10, fontWeight: 600,
            background: 'rgba(0,212,255,.1)',
            color: 'var(--accent)',
            border: '1px solid rgba(0,212,255,.25)',
            borderRadius: 6, padding: '3px 8px',
            letterSpacing: 1,
          }}>ResNet50</span>
        </div>
 
        {/* Statut API + thème */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {authUser && (
            <>
              <span style={{
                fontSize: 12,
                color: 'var(--muted)',
                border: '1px solid var(--border)',
                borderRadius: 999,
                padding: '6px 10px',
              }} className="mono">
                {authUser.name}
              </span>
              <button
                type="button"
                className="theme-toggle"
                onClick={logout}
                title="Se deconnecter"
              >
                Deconnexion
              </button>
            </>
          )}
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Activer le mode jour' : 'Activer le mode nuit'}
            title={theme === 'dark' ? 'Passer en mode jour' : 'Passer en mode nuit'}
          >
            {theme === 'dark' ? '☀️ Jour' : '🌙 Nuit'}
          </button>
          <div style={{
            width: 8, height: 8, borderRadius: '50%',
            background: apiOk === null ? 'var(--muted)' : apiOk ? 'var(--green)' : 'var(--red)',
          }} className={apiOk === true ? 'pulsing' : ''} />
          <span style={{ fontSize: 12, color: 'var(--muted)' }} className="mono">
            {apiOk === null ? 'Connexion...' : apiOk ? 'API connectée' : 'API hors ligne'}
          </span>
        </div>
      </header>
 
      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <div style={{
        textAlign: 'center', padding: '52px 24px 36px',
        background: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(0,212,255,.06), transparent)',
      }}>
        <h1 style={{
          fontSize: 'clamp(28px, 5vw, 48px)',
          fontWeight: 800,
          letterSpacing: -1.5,
          marginBottom: 14,
          lineHeight: 1.1,
        }}>
          Détection de{' '}
          <span style={{
            color: 'var(--accent)',
            textShadow: '0 0 30px rgba(0,212,255,.4)',
          }}>
            Pneumonie
          </span>
          {' '}par IA
        </h1>
        <p style={{
          color: 'var(--muted)', fontSize: 15, maxWidth: 500,
          margin: '0 auto', lineHeight: 1.6,
        }}>
          {authUser
            ? 'Upload une radio thoracique · Analyse par ResNet50 · Visualisation Grad-CAM'
            : 'Connecte-toi ou cree un compte pour acceder a l interface d analyse.'}
        </p>
      </div>

      {authUser ? (
        <>
      {/* ── Alerte API hors ligne ────────────────────────────────────────── */}
      {apiOk === false && (
        <div style={{
          maxWidth: 900, margin: '0 auto 24px', padding: '0 24px',
        }}>
          <div style={{
            background: 'rgba(255,145,0,.08)',
            border: '1px solid rgba(255,145,0,.3)',
            borderRadius: 12, padding: '14px 20px',
            fontSize: 13, color: 'var(--orange)',
          }}>
            ⚠️ <strong>Backend non détecté.</strong> Vérifie l'URL API et le CORS côté backend :{' '}
            <code style={{
              background: 'var(--code-bg)',
              padding: '2px 8px', borderRadius: 4,
            }} className="mono">
              API Cloud Run indisponible ou CORS non autorisé
            </code>
          </div>
        </div>
      )}
 
      {/* ── Corps ───────────────────────────────────────────────────────── */}
      <main style={{
        maxWidth: 1100, margin: '0 auto',
        padding: '0 24px 80px',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 24,
      }}>
 
        {/* ── Colonne gauche : upload ──────────────────────────────────── */}
        <div className="glow-card" style={{ padding: 24 }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: 18,
          }}>
            <h2 style={{ fontSize: 14, fontWeight: 700, letterSpacing: 1, color: 'var(--muted)' }}>
              📤 IMAGE X-RAY
            </h2>
            {preview && (
              <button onClick={reset} style={{
                background: 'none',
                border: '1px solid var(--border)',
                color: 'var(--muted)',
                borderRadius: 8, padding: '5px 14px',
                cursor: 'pointer', fontSize: 12,
                fontFamily: 'Syne, sans-serif',
                transition: 'all .2s',
              }}>
                ✕ Réinitialiser
              </button>
            )}
          </div>
          <DropZone onFile={handleFile} preview={preview} filename={filename} />
        </div>
 
        {/* ── Colonne droite : résultats ───────────────────────────────── */}
        <div className="glow-card" style={{ padding: 24 }}>
          <h2 style={{
            fontSize: 14, fontWeight: 700, letterSpacing: 1,
            color: 'var(--muted)', marginBottom: 18,
          }}>
            🔬 ANALYSE
          </h2>
 
          {/* Vide */}
          {!loading && !result && !error && (
            <div style={{
              height: '80%', display: 'flex',
              flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', gap: 12,
              color: 'var(--muted)', textAlign: 'center',
            }}>
              <span style={{ fontSize: 48, opacity: .3 }}>🫁</span>
              <span style={{ fontSize: 14 }}>
                Upload une image pour démarrer
              </span>
            </div>
          )}
 
          {/* Loading */}
          {loading && (
            <div style={{
              height: '80%', display: 'flex',
              flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', gap: 16,
            }}>
              <Spinner />
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                Analyse en cours...
              </span>
            </div>
          )}
 
          {/* Erreur */}
          {error && !loading && (
            <div style={{
              background: 'rgba(255,61,87,.08)',
              border: '1px solid rgba(255,61,87,.3)',
              borderRadius: 12, padding: 16,
              color: 'var(--red)', fontSize: 13,
            }}>
              ❌ {error}
              <div style={{ marginTop: 8, color: 'var(--muted)', fontSize: 12 }}>
                Vérifie que le backend est lancé sur le port 8000.
              </div>
            </div>
          )}
 
          {/* Résultats */}
          {result && !loading && (
            <div className="fade-up">
              <ResultCard cls={result.class} confidence={result.confidence} />
 
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr',
                gap: 12, marginBottom: 20,
              }}>
                <StatChip label="Normal"    value={`${result.normal_prob.toFixed(1)}%`} color="var(--green)" />
                <StatChip label="Pneumonie" value={`${result.pneumo_prob.toFixed(1)}%`} color="var(--red)"   />
              </div>
 
              <ProbBar label="NORMAL"    value={result.normal_prob} color="var(--green)" />
              <ProbBar label="PNEUMONIA" value={result.pneumo_prob} color="var(--red)"   />
            </div>
          )}
        </div>
 
        {/* ── Grad-CAM pleine largeur ──────────────────────────────────── */}
        {result && (
          <div className="glow-card fade-up" style={{
            gridColumn: '1 / -1', padding: 28,
          }}>
            <h2 style={{
              fontSize: 14, fontWeight: 700, letterSpacing: 1,
              color: 'var(--muted)', marginBottom: 6,
            }}>
              🔥 GRAD-CAM EXPLAINABILITY
            </h2>
            <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 24 }}>
              Les zones <span style={{ color: 'var(--red)' }}>chaudes (rouge)</span> indiquent
              les régions qui ont influencé la décision du modèle.
            </p>
 
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20,
            }}>
              {[
                { label: 'X-Ray original',  src: result.original, border: 'var(--border)' },
                { label: 'Grad-CAM Overlay', src: result.overlay, border: 'rgba(0,212,255,.3)' },
              ].map(({ label, src, border }) => (
                <div key={label}>
                  <p style={{
                    fontSize: 12, fontWeight: 600,
                    color: 'var(--muted)', letterSpacing: 1,
                    marginBottom: 10, textTransform: 'uppercase',
                  }}>
                    {label}
                  </p>
                  <img
                    src={`data:image/png;base64,${src}`}
                    alt={label}
                    style={{
                      width: '100%', borderRadius: 12,
                      border: `1px solid ${border}`,
                      boxShadow: border !== 'var(--border)'
                        ? '0 0 20px rgba(0,212,255,.15)' : 'none',
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {result && (
          <div style={{ gridColumn: '1 / -1' }}>
            <AdvicePanel cls={result.class} />
          </div>
        )}
      </main>
      </>
      ) : (
      <main style={{
        maxWidth: 900,
        margin: '0 auto',
        padding: '0 24px 80px',
      }}>
        <AuthPanel
          mode={authMode}
          setMode={(nextMode) => {
            setAuthMode(nextMode)
            setAuthError(null)
          }}
          form={authForm}
          setForm={setAuthForm}
          onSubmit={handleAuthSubmit}
          error={authError}
        />
      </main>
      )}
 
      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '20px 32px',
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        textAlign: 'center',
      }}>
        <span style={{ fontSize: 12, color: 'var(--muted)' }} className="mono">
          Copyright (c) 2026 PneumoNet. Tous droits reserves.
        </span>
      </footer>
    </div>
  )
}

function AuthPanel({ mode, setMode, form, setForm, onSubmit, error }) {
  const isLogin = mode === 'login'

  return (
    <section className="glow-card fade-up" style={{
      maxWidth: 520,
      margin: '0 auto',
      padding: 28,
    }}>
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>
          {isLogin ? 'Connexion' : 'Creer un compte'}
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>
          {isLogin
            ? 'Connecte-toi pour acceder a l analyse IA.'
            : 'Inscris-toi pour utiliser l interface d analyse.'}
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 10,
        marginBottom: 18,
      }}>
        <button
          type="button"
          className="auth-tab"
          data-active={isLogin}
          onClick={() => setMode('login')}
        >
          Se connecter
        </button>
        <button
          type="button"
          className="auth-tab"
          data-active={!isLogin}
          onClick={() => setMode('register')}
        >
          Creer un compte
        </button>
      </div>

      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {!isLogin && (
          <input
            className="auth-input"
            type="text"
            placeholder="Nom complet"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        )}
        <input
          className="auth-input"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          className="auth-input"
          type="password"
          placeholder="Mot de passe"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          minLength={6}
          required
        />

        {error && (
          <div style={{
            border: '1px solid rgba(255,61,87,.35)',
            background: 'rgba(255,61,87,.08)',
            borderRadius: 10,
            padding: '10px 12px',
            color: 'var(--red)',
            fontSize: 13,
          }}>
            {error}
          </div>
        )}

        <button className="auth-submit" type="submit">
          {isLogin ? 'Entrer dans PneumoNet' : 'Creer mon compte'}
        </button>
      </form>
    </section>
  )
}