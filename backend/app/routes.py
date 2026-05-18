import os
import random
import json
import google.generativeai as genai
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from app import db
from app.models import Farmer, CapteurIoT, ImageSol
from app.utils import analyser_image_avec_ia, recommander_culture, recommander_engrais

bp = Blueprint('main', __name__)

# --- Configuration de l'IA Générative (ChatGPT-like) ---
# Obtenez une clé gratuite sur https://aistudio.google.com/
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY") 
genai.configure(api_key=GEMINI_API_KEY)
model_ai = genai.GenerativeModel('gemini-2.5-flash')

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@bp.route('/upload_image', methods=['POST'])
def upload_image():
    if 'image' not in request.files:
        print("Erreur 400: 'image' not in request.files")
        return jsonify({'error': 'Aucune image trouvée dans la requête'}), 400
    
    file = request.files['image']
    farmer_id = request.form.get('farmer_id')

    if file.filename == '':
        print("Erreur 400: file.filename == ''")
        return jsonify({'error': 'Aucun fichier sélectionné'}), 400

    if not farmer_id:
         print("Erreur 400: farmer_id missing")
         return jsonify({'error': 'L\'ID du farmer est requis'}), 400

    # Vérifie si le Farmer existe
    farmer = Farmer.query.get(farmer_id)
    if not farmer:
        return jsonify({'error': 'Farmer introuvable'}), 404

    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        # Nom de fichier unique pour éviter les collisions
        unique_filename = f"farmer_{farmer_id}_{filename}"
        filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], unique_filename)
        
        print(f"Tentative de sauvegarde de l'image : {filepath}")
        
        try:
            file.save(filepath)
            print("Image sauvegardée avec succès sur le disque.")
            
            # Analyse de l'image par l'IA
            print("Début de l'analyse IA...")
            resultat_ia = analyser_image_avec_ia(filepath)
            print(f"Analyse terminée. Succès: {resultat_ia.get('success')}")
            
            # Enregistrement dans la base de données
            print("Enregistrement dans la base de données...")
            nouvelle_image = ImageSol(
                chemin_fichier=filepath,
                resultat_analyse=json.dumps(resultat_ia), 
                farmer_id=farmer_id
            )
            db.session.add(nouvelle_image)
            db.session.commit()
            print("Données enregistrées avec succès.")
            
            return jsonify({
                'message': 'Image uploadée avec succès',
                'image': nouvelle_image.to_dict(),
                'analyse': resultat_ia
            }), 201
            
        except Exception as e:
            print(f"ERREUR lors du processus d'upload/analyse : {str(e)}")
            import traceback
            traceback.print_exc()
            db.session.rollback()
            return jsonify({'error': f"Erreur interne du serveur : {str(e)}"}), 500

    print(f"Erreur 400: extension non autorisée pour {file.filename}")
    return jsonify({'error': 'Type de fichier non autorisé (png, jpg, jpeg, gif, webp)'}), 400

@bp.route('/donnees_capteur', methods=['POST'])
@bp.route('/api/data', methods=['POST'])
def donnees_capteur():
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'Données JSON invalides ou manquantes'}), 400

    # Vérification du format (nouveau format multi-capteurs ou ancien format simple)
    is_multi = all(k in data for k in ['temp_air', 'hum_air', 'hum_sol', 'farmer_id'])
    
    if is_multi:
        farmer_id = data['farmer_id']
        # Vérifie si le Farmer existe
        farmer = Farmer.query.get(farmer_id)
        if not farmer:
            return jsonify({'error': 'Farmer introuvable'}), 404

        try:
            # Préparation des données à enregistrer
            readings = [
                {'type': 'temperature', 'valeur': float(data['temp_air'])},
                {'type': 'humidite_air', 'valeur': float(data['hum_air'])},
                {'type': 'humidite', 'valeur': float(data['hum_sol'])}
            ]

            for r in readings:
                nouveau_capteur = CapteurIoT(
                    type=r['type'],
                    valeur=r['valeur'],
                    farmer_id=farmer_id
                )
                db.session.add(nouveau_capteur)
                
                # Mise à jour des données en temps réel
                if r['type'] == 'temperature':
                    LATEST_SENSORS_DATA['temperature'] = r['valeur']
                elif r['type'] == 'humidite':
                    LATEST_SENSORS_DATA['humidite'] = r['valeur']
                elif r['type'] == 'humidite_air':
                    LATEST_SENSORS_DATA['humidite_air'] = r['valeur']

            # Mise à jour des nutriments et environnement (directement depuis la racine du JSON)
            LATEST_SENSORS_DATA['N'] = data.get('N', LATEST_SENSORS_DATA['N'])
            LATEST_SENSORS_DATA['P'] = data.get('P', LATEST_SENSORS_DATA['P'])
            LATEST_SENSORS_DATA['K'] = data.get('K', LATEST_SENSORS_DATA['K'])
            LATEST_SENSORS_DATA['ph'] = data.get('ph', LATEST_SENSORS_DATA['ph'])
            LATEST_SENSORS_DATA['rainfall'] = data.get('rainfall', LATEST_SENSORS_DATA['rainfall'])

            db.session.commit()
            return jsonify({
                'message': 'Données multi-capteurs enregistrées avec succès',
                'pump_state': PUMP_STATE
            }), 201

        except Exception as e:
            db.session.rollback()
            return jsonify({'error': str(e)}), 500

    # --- Ancien format (rétrocompatibilité) ---
    required_fields = ['type', 'valeur', 'farmer_id']
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Format de données non reconnu. Attendu: multi-capteurs ou type/valeur/farmer_id'}), 400

    # Vérifie si le Farmer existe
    farmer = Farmer.query.get(data['farmer_id'])
    if not farmer:
        return jsonify({'error': 'Farmer introuvable'}), 404

    try:
        valeur = float(data['valeur'])
        nouveau_capteur = CapteurIoT(
            type=data['type'],
            valeur=valeur,
            farmer_id=data['farmer_id']
        )
        
        db.session.add(nouveau_capteur)
        db.session.commit()

        # Mettre à jour les données en temps réel
        capteur_type = data['type'].lower()
        if capteur_type == 'humidite':
            LATEST_SENSORS_DATA['humidite'] = valeur
        elif capteur_type in LATEST_SENSORS_DATA:
            LATEST_SENSORS_DATA[capteur_type] = valeur

        return jsonify({'message': 'Donnée enregistrée avec succès'}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# État global de la pompe (par zones)
PUMP_REQUESTS = set() # Ensemble des IDs de zones demandant l'irrigation
PUMP_STATE = {
    'isActive': False,
    'mode': 'manuel'
}

LATEST_SENSORS_DATA = {
    'humidite': 50, 
    'temperature': 24, 
    'humidite_air': 45,
    'ph': 6.5,
    'N': 80,
    'P': 40,
    'K': 40,
    'rainfall': 150
}

@bp.route('/api/sensors', methods=['GET'])
def get_sensors():
    # On retourne les vraies données provenant de l'ESP32 sans modification.
    return jsonify(LATEST_SENSORS_DATA)

@bp.route('/api/pump', methods=['GET'])
def get_pump_state():
    return jsonify(PUMP_STATE)

@bp.route('/api/pump/toggle', methods=['POST'])
def toggle_pump():
    global PUMP_STATE
    data = request.get_json()
    
    zone_id = data.get('zone_id', 'default')
    is_active = data.get('isActive', False)
    mode = data.get('mode', 'manuel')
    
    # Gestion du registre des demandes par zone
    if is_active:
        PUMP_REQUESTS.add(zone_id)
    else:
        if zone_id in PUMP_REQUESTS:
            PUMP_REQUESTS.remove(zone_id)
            
    # La pompe physique est ACTIVE si au moins une zone la demande
    PUMP_STATE['isActive'] = len(PUMP_REQUESTS) > 0
    PUMP_STATE['mode'] = mode
    
    return jsonify({
        'status': 'success',
        'state': PUMP_STATE,
        'active_zones': list(PUMP_REQUESTS)
    }), 200

# --- NOUVELLES ROUTES ML ---

@bp.route('/api/recommend/crop', methods=['POST'])
@bp.route('/api/recommendation/crop', methods=['POST'])
def recommend_crop():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'JSON vide'}), 400
        
    required_fields = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
    if not all(field in data for field in required_fields):
        return jsonify({'error': f'Les champs suivants sont requis : {required_fields}'}), 400
        
    try:
        # Conversion
        N = float(data['N'])
        P = float(data['P'])
        K = float(data['K'])
        temp = float(data['temperature'])
        hum = float(data['humidity'])
        ph = float(data['ph'])
        rain = float(data['rainfall'])
        
        result = recommander_culture(N, P, K, temp, hum, ph, rain)
        if 'error' in result:
            return jsonify(result), 500
            
        # Compatibilité : on renvoie 'prediction' car le frontend l'attend
        return jsonify({
            **result,
            'prediction': result.get('culture_recommandee'),
            'confidence': result.get('confiance')
        }), 200
    except ValueError:
        return jsonify({'error': 'Toutes les valeurs doivent être numériques'}), 400

@bp.route('/api/recommend/fertilizer', methods=['POST'])
@bp.route('/api/recommendation/fertilizer', methods=['POST'])
def recommend_fertilizer():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'JSON vide'}), 400
        
    # On vérifie la présence de culture ou crop_type, et des nutriments
    has_crop = 'culture' in data or 'crop_type' in data
    required_nutrients = ['N', 'P', 'K']
    if not (has_crop and all(field in data for field in required_nutrients)):
        return jsonify({'error': 'Les champs N, P, K et culture (ou crop_type) sont requis'}), 400
        
    try:
        # Compatibilité : 'culture' ou 'crop_type' (envoyé par le frontend)
        culture = data.get('culture') or data.get('crop_type')
        if not culture:
             return jsonify({'error': 'Le champ culture ou crop_type est requis'}), 400
             
        N = float(data['N'])
        P = float(data['P'])
        K = float(data['K'])
        
        result = recommander_engrais(culture, N, P, K)
        if 'error' in result:
            return jsonify(result), 404
        return jsonify(result), 200
    except ValueError:
        return jsonify({'error': 'N, P et K doivent être numériques'}), 400

from app.knowledge_base import get_agricultural_answer

@bp.route('/api/chat', methods=['POST'])
def chat():
    data = request.get_json()
    if not data or 'message' not in data:
        return jsonify({'error': 'Message manquant'}), 400
    
    user_message = data['message']

    # Préparation du contexte en temps réel pour l'IA
    contexte_ferme = (
        f"ÉTAT ACTUEL DE LA FERME :\n"
        f"- Humidité Sol: {LATEST_SENSORS_DATA['humidite']}%\n"
        f"- Température Air: {LATEST_SENSORS_DATA['temperature']}°C\n"
        f"- Humidité Air: {LATEST_SENSORS_DATA['humidite_air']}%\n"
        f"- NPK: N={LATEST_SENSORS_DATA['N']}, P={LATEST_SENSORS_DATA['P']}, K={LATEST_SENSORS_DATA['K']}\n"
        f"- Pompe: {'ALLUMÉE' if PUMP_STATE['isActive'] else 'ÉTEINTE'} (Mode: {PUMP_STATE['mode']})\n"
    )

    try:
        # Prompt enrichi pour transformer l'IA en véritable expert AgriNature
        prompt = (
            f"Tu es AgriBot, l'IA experte du système AgriNature. "
            f"Voici les données réelles des capteurs de la ferme : \n{contexte_ferme}\n"
            f"Réponds de manière professionnelle et utile à l'agriculteur sur ses cultures ou son système IoT : {user_message}"
        )
        
        response = model_ai.generate_content(prompt)
        return jsonify({'response': response.text})
        
    except Exception as e:
        print(f"Erreur Gemini (Clé probablement invalide) : {e}")
        # Fallback intelligent qui utilise quand même les données locales
        return jsonify({
            'response': f"Je vois que l'humidité de ton sol est à {LATEST_SENSORS_DATA['humidite']}%. Pour l'instant, je ne peux pas accéder à ma base de connaissances complète, mais n'hésite pas à surveiller le dashboard !"
        })
