#!/bin/bash

echo "🚀 Pizza Pipeline - Setup and Launch"
echo "================================="

# Vérifier que nous sommes dans le bon répertoire
if [ ! -f "docker-compose.yml" ]; then
    echo "❌ Erreur: Exécutez ce script depuis la racine du projet (où se trouve docker-compose.yml)"
    exit 1
fi

echo "📦 Installation des dépendances frontend..."
cd web
npm install
cd ..

echo "🔧 Vérification des fichiers de configuration..."
if [ ! -f "web/.env" ]; then
    cp web/.env.sample web/.env
    echo "✅ Fichier web/.env créé"
fi

if [ ! -f "api/.env" ]; then
    cp api/.env.sample api/.env
    echo "✅ Fichier api/.env créé"
    echo "⚠️  ATTENTION: Configurez GCP_BUCKET et GOOGLE_APPLICATION_CREDENTIALS dans api/.env"
fi

echo ""
echo "🎯 Choix de lancement:"
echo "1. Développement frontend seul (npm run dev)"
echo "2. Développement API seule (uvicorn)"
echo "3. Stack complète avec Docker (docker-compose up)"
echo ""
read -p "Votre choix (1-3): " choice

case $choice in
    1)
        echo "🌐 Lancement frontend en mode dev..."
        cd web
        npm run dev
        ;;
    2)
        echo "🐍 Lancement API en mode dev..."
        cd api
        echo "Installation des dépendances Python..."
        python -m venv venv
        source venv/bin/activate
        pip install -r requirements.txt
        echo "Démarrage de l'API..."
        uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
        ;;
    3)
        echo "🐳 Lancement stack complète avec Docker..."
        docker-compose up --build
        ;;
    *)
        echo "❌ Choix invalide"
        exit 1
        ;;
esac
