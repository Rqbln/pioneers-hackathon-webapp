# Pizza Pipeline Project Structure

```
pizza-webapp/
├── README.md                      # Documentation complète
├── docker-compose.yml             # Orchestration Docker
├── dev-setup.sh                   # Script de setup automatique
│
├── web/                           # Frontend React 18 + TypeScript
│   ├── package.json               # Dépendances npm
│   ├── package-lock.json          # Lock file npm
│   ├── tsconfig.json              # Config TypeScript
│   ├── tsconfig.node.json         # Config TypeScript (node)
│   ├── vite.config.ts             # Config Vite
│   ├── index.html                 # Page HTML racine
│   ├── Dockerfile                 # Image Docker (Nginx)
│   ├── nginx.conf                 # Config Nginx
│   ├── .env                       # Variables locales
│   ├── .env.sample                # Template variables
│   ├── dist/                      # Build artifacts (généré)
│   │   └── index.html
│   └── src/
│       ├── main.tsx               # Point d'entrée React
│       ├── App.tsx                # Composant racine
│       ├── types.ts               # Types TypeScript
│       ├── vite-env.d.ts          # Types Vite
│       ├── api/
│       │   └── client.ts          # Client HTTP API
│       ├── store/
│       │   └── index.ts           # Store Zustand
│       ├── components/
│       │   ├── Banner.tsx         # Bannière avertissement
│       │   └── Navbar.tsx         # Navigation
│       └── routes/
│           ├── Dashboard.tsx      # Page d'accueil
│           ├── Recorder.tsx       # Enregistrement audio
│           ├── History.tsx        # Historique
│           ├── Settings.tsx       # Paramètres
│           └── Report.tsx         # Rapport hebdomadaire
│
└── api/                           # Backend FastAPI + Python 3.11
    ├── requirements.txt           # Dépendances Python
    ├── Dockerfile                 # Image Docker (+ ffmpeg)
    ├── .env                       # Variables locales
    ├── .env.sample                # Template variables
    ├── venv/                      # Env virtuel Python (local)
    └── app/
        ├── __init__.py            # Package Python
        ├── main.py                # Application FastAPI
        ├── schemas.py             # Modèles Pydantic
        ├── storage.py             # Interface GCS
        └── audio.py               # Transcodage ffmpeg
```

## Statistiques

- **Frontend** : 11 fichiers TypeScript/React
- **Backend** : 5 fichiers Python
- **Configuration** : 8 fichiers (Docker, env, build)
- **Documentation** : 2 fichiers (README, arborescence)

**Total** : 26 fichiers de code prêts à l'emploi, zéro placeholder.

## Technologies

### Frontend Stack
- React 18 (JSX Transform)
- TypeScript 5.0 (strict)
- Vite 4.5 (build/dev)
- React Router 6 (navigation)
- Zustand 4.4 (state)

### Backend Stack  
- FastAPI 0.104 (API REST)
- Pydantic 2.5 (validation)
- Uvicorn 0.24 (ASGI server)
- Google Cloud Storage 2.12
- ffmpeg (transcodage audio)

### Infrastructure
- Docker + Docker Compose
- Nginx (SPA hosting)
- Python 3.11 + Node 18
