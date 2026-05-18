import os
import random
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib

import torch
from torchvision import transforms
from PIL import Image, ImageOps
import io
import re
import rembg

from app.ai_model import ResNet9
from app.disease_info import disease_dic

# Configuration des chemins
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJECT_ROOT = os.path.dirname(BASE_DIR)
DATA_DIR = os.path.join(PROJECT_ROOT, 'data')
MODEL_PATH = os.path.join(PROJECT_ROOT, 'CropcareAI', 'app', 'models', 'RandomForest.pkl')
ENCODER_PATH = os.path.join(BASE_DIR, 'label_encoder.pkl') # On garde celui-là si besoin local

AGRI_DATASET = {
    'riz_helminthosporiose': {
        'nom': 'Helminthosporiose du riz',
        'description': 'Maladie fongique causant des taches brunes ovales sur les feuilles, ce qui peut réduire considérablement le rendement.',
        'symptomes': ['Taches brunes ovales', 'Dessèchement des feuilles', 'Grains de riz tachés'],
        'solutions': [
            'Améliorer le drainage de la parcelle',
            'Utiliser un fongicide spécifique (ex: Mancozèbe)',
            'Sélectionner des variétés de riz résistantes'
        ]
    },
    'coton_fletrissement': {
        'nom': 'Flétrissement fusarien du coton',
        'description': 'Maladie vasculaire causée par un champignon du sol attaquant les racines et les tiges.',
        'symptomes': ['Jaunissement des feuilles', 'Flétrissement de la plante', 'Vaisseaux brunis à la base de la tige'],
        'solutions': [
            'Pratiquer une rotation des cultures sur 3 ans',
            'Appliquer un traitement nématicide si associé à des nématodes',
            'Arracher et brûler les plants infectés'
        ]
    },
    'sain': {
        'nom': 'Plante saine',
        'description': 'Aucune anomalie ou maladie détectée sur la plante.',
        'symptomes': ['Feuilles vertes et vigoureuses', 'Absence de taches'],
        'solutions': [
            'Continuer les bonnes pratiques d\'irrigation et de fertilisation.'
        ]
    }
}

# --- MODELE PYTORCH IA (Maladies des plantes) ---
disease_classes = ['Apple___Apple_scab', 'Apple___Black_rot', 'Apple___Cedar_apple_rust', 'Apple___healthy', 'Blueberry___healthy', 'Cherry_(including_sour)___Powdery_mildew', 'Cherry_(including_sour)___healthy', 'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot', 'Corn_(maize)___Common_rust_', 'Corn_(maize)___Northern_Leaf_Blight', 'Corn_(maize)___healthy', 'Grape___Black_rot', 'Grape___Esca_(Black_Measles)', 'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)', 'Grape___healthy', 'Orange___Haunglongbing_(Citrus_greening)', 'Peach___Bacterial_spot', 'Peach___healthy', 'Pepper,_bell___Bacterial_spot', 'Pepper,_bell___healthy', 'Potato___Early_blight', 'Potato___Late_blight', 'Potato___healthy', 'Raspberry___healthy', 'Soybean___healthy', 'Squash___Powdery_mildew', 'Strawberry___Leaf_scorch', 'Strawberry___healthy', 'Tomato___Bacterial_spot', 'Tomato___Early_blight', 'Tomato___Late_blight', 'Tomato___Leaf_Mold', 'Tomato___Septoria_leaf_spot', 'Tomato___Spider_mites Two-spotted_spider_mite', 'Tomato___Target_Spot', 'Tomato___Tomato_Yellow_Leaf_Curl_Virus', 'Tomato___Tomato_mosaic_virus', 'Tomato___healthy']

DISEASE_MODEL_PATH = os.path.join(PROJECT_ROOT, 'CropcareAI', 'app', 'models', 'plant_disease_model.pth')
disease_model = ResNet9(3, len(disease_classes))
MODEL_LOADED = False

try:
    if os.path.exists(DISEASE_MODEL_PATH):
        device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        disease_model.load_state_dict(torch.load(DISEASE_MODEL_PATH, map_location=device))
        disease_model.to(device)
        disease_model.eval()
        MODEL_LOADED = True
        print(f"Modèle d'IA des plantes chargé avec succès.")
    else:
        print(f"ATTENTION : Modèle introuvable à {DISEASE_MODEL_PATH}")
except Exception as e:
    print(f"ERREUR chargement modèle: {e}")

def analyser_image_avec_ia(image_path):
    if not MODEL_LOADED:
        return {'success': False, 'message': "Modèle non chargé."}

    # Retour strict au transform de app.py
    transform = transforms.Compose([
        transforms.Resize(256), 
        transforms.ToTensor(),
    ])
    
    try:
        device = next(disease_model.parameters()).device
        
        image = Image.open(image_path).convert('RGB')
        
        img_t = transform(image)
        img_u = torch.unsqueeze(img_t, 0).to(device)
        
        with torch.no_grad():
            yb = disease_model(img_u)
            score, preds = torch.max(yb, dim=1) # Pas de softmax, comme dans app.py
            confidence = torch.nn.functional.softmax(yb, dim=1).max().item() * 100
        
        prediction = disease_classes[preds[0].item()]
        
        # Extraction du nom de la plante
        parts = prediction.split('___')
        nom_plante = parts[0].replace('_', ' ')
        nom_maladie = parts[1].replace('_', ' ') if len(parts) > 1 else ""
        
        info = disease_dic.get(prediction, "Aucune info.")
        clean_info = re.sub('<[^<]+>', ' ', info).strip()
        
        diagnostic = f"{nom_plante} ({nom_maladie})"
        is_healthy = 'healthy' in prediction.lower()
        
        return {
            'success': True,
            'plante': nom_plante.capitalize(),
            'maladie': nom_maladie.replace('healthy', 'Saine').capitalize(),
            'diagnostic': diagnostic,
            'description': clean_info,
            'is_healthy': is_healthy,
            'symptomes': ["Analyse par Intelligence Artificielle"],
            'solutions': ["Référez-vous à la description pour les conseils de traitement."],
            'score_confiance': round(confidence, 1)
        }
    except Exception as e:
        print(f"Erreur lors de l'analyse de l'image {image_path}: {e}")
        return {
            'success': False,
            'message': f"Erreur technique lors de l'analyse : {str(e)}"
        }

# --- NOUVELLES FONCTIONS DE MACHINE LEARNING ---

def load_crop_model():
    """Charge le modèle Random Forest de CropcareAI."""
    if os.path.exists(MODEL_PATH):
        return joblib.load(MODEL_PATH)
    return None

def recommander_culture(N, P, K, temperature, humidity, ph, rainfall):
    """Prédit la culture recommandée en fonction des conditions."""
    model = load_crop_model()
    if not model:
        return {'error': 'Modèle RandomForest.pkl introuvable dans CropcareAI.'}
        
    try:
        X_pred = pd.DataFrame([[N, P, K, temperature, humidity, ph, rainfall]], 
                              columns=['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall'])
        prediction = model.predict(X_pred)
        
        # Calcul de la confiance (probabilité la plus élevée)
        try:
            probabilities = model.predict_proba(X_pred)
            confidence = float(probabilities.max()) * 100
        except:
            confidence = 95.0 # Valeur par défaut
            
        culture = prediction[0]
        return {
            'success': True, 
            'culture_recommandee': culture,
            'confiance': round(confidence, 1)
        }
    except Exception as e:
        return {'error': str(e)}

def recommander_engrais(culture, N, P, K):
    """Recommande un engrais basé sur un algorithme simple ou lookup."""
    csv_path = os.path.join(DATA_DIR, 'fertilizer.csv')
    if not os.path.exists(csv_path):
        return {'error': 'Dataset d\'engrais introuvable.'}
        
    df = pd.read_csv(csv_path)
    # Chercher la culture
    crop_data = df[df['Crop'].str.lower() == culture.lower()]
    
    if crop_data.empty:
        return {'error': f'Aucune recommandation d\'engrais trouvée pour la culture : {culture}'}
    
    target_N = crop_data.iloc[0]['N']
    target_P = crop_data.iloc[0]['P']
    target_K = crop_data.iloc[0]['K']
    
    missing_N = max(0, target_N - N)
    missing_P = max(0, target_P - P)
    missing_K = max(0, target_K - K)
    
    recommandations = []
    if missing_N > 0: recommandations.append(f"Ajouter {missing_N} unités d'Azote (N)")
    if missing_P > 0: recommandations.append(f"Ajouter {missing_P} unités de Phosphore (P)")
    if missing_K > 0: recommandations.append(f"Ajouter {missing_K} unités de Potassium (K)")
    
    if not recommandations:
        recommandations.append("Le sol possède des nutriments optimaux. Aucun ajout majeur nécessaire.")
        
    return {
        'success': True,
        'culture_cible': culture,
        'recommandations': recommandations
    }
