# 🌿 AgriNature - Smart IoT Irrigation & IA Diagnostics

AgriNature est une plateforme intelligente d'aide à la décision pour les agriculteurs, combinant l'Intelligence Artificielle et l'Internet des Objets (IoT).

## 🚀 Fonctionnalités
- **🔬 Diagnostic IA** : Détection des maladies des plantes via vision par ordinateur.
- **📱 Contrôle IoT** : Surveillance de l'humidité/température et contrôle de pompe à distance (ESP32).
- **🤖 AgriBot** : Assistant conversationnel expert alimenté par Google Gemini AI.
- **📄 Rapports PDF** : Génération automatique de protocoles de traitement.

## 🛠 Installation

### 1. Backend (Flask)
```bash
cd backend
pip install -r requirements.txt
# Ajoutez votre clé Gemini dans app/routes.py (GEMINI_API_KEY)
python run.py
```

### 2. Frontend (React)
```bash
cd frontend
npm install
npm start
```

### 3. ESP32 (Firmware)
- Ouvrez `arduino_firmware/esp32_ferme_intelligente.ino` dans l'IDE Arduino.
- Configurez votre WiFi et l'IP de votre serveur.
- Téléversez sur votre carte ESP32.

## 👥 Partage & Collaboration
- **Lien GitHub** : Partagez l'URL du dépôt avec vos membres.
- **Pull/Push** : Utilisez `git pull` pour récupérer les dernières mises à jour.
- **Issues** : Utilisez les "Issues" de GitHub pour lister les bugs ou les idées.

---
Projet développé pour la compétition d'innovation **EMSI INNOV**.
