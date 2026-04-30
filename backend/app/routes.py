import os
import random
import json
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from app import db
from app.models import Farmer, CapteurIoT, ImageSol
from app.utils import analyser_image_avec_ia, recommander_culture, recommander_engrais

bp = Blueprint('main', __name__)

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
def donnees_capteur():
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'Données JSON invalides ou manquantes'}), 400

    required_fields = ['type', 'valeur', 'farmer_id']
    if not all(field in data for field in required_fields):
        return jsonify({'error': f'Les champs suivants sont requis : {required_fields}'}), 400

    # Vérifie si le Farmer existe
    farmer = Farmer.query.get(data['farmer_id'])
    if not farmer:
        return jsonify({'error': 'Farmer introuvable'}), 404

    # Validation du type numérique
    try:
        valeur = float(data['valeur'])
    except ValueError:
        return jsonify({'error': 'Le champ valeur doit être numérique'}), 400

    try:
        nouveau_capteur = CapteurIoT(
            type=data['type'],
            valeur=valeur,
            farmer_id=data['farmer_id']
        )
        
        db.session.add(nouveau_capteur)
        db.session.commit()

        return jsonify({
            'message': 'Données du capteur enregistrées avec succès',
            'data': nouveau_capteur.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Variables en mémoire pour la simulation de l'automatisation
PUMP_STATE = {
    'isActive': False,
    'mode': 'manuel'
}

@bp.route('/api/sensors', methods=['GET'])
def get_sensors():
    # Simulation de données très variées pour pouvoir valider l'IA sur plusieurs cultures
    return jsonify({
        'humidite': random.randint(15, 95), 
        'temperature': random.randint(15, 35), 
        'ph': round(random.uniform(5.0, 8.0), 1),
        'N': random.randint(10, 120),
        'P': random.randint(10, 120),
        'K': random.randint(10, 120),
        'rainfall': random.randint(50, 250)
    })

@bp.route('/api/pump', methods=['GET'])
def get_pump_state():
    return jsonify(PUMP_STATE)

@bp.route('/api/pump/toggle', methods=['POST'])
def toggle_pump():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'JSON vide'}), 400
        
    if 'isActive' in data:
        if not isinstance(data['isActive'], bool):
            return jsonify({'error': 'isActive doit être un booléen'}), 400
        PUMP_STATE['isActive'] = data['isActive']
        
    if 'mode' in data:
        if data['mode'] not in ['manuel', 'auto']:
            return jsonify({'error': 'mode doit être manuel ou auto'}), 400
        PUMP_STATE['mode'] = data['mode']
        
    action_str = "activée" if PUMP_STATE['isActive'] else "désactivée"
    return jsonify({
        'message': f"Pompe {action_str} en mode {PUMP_STATE['mode']}", 
        'state': PUMP_STATE
    }), 200

# --- NOUVELLES ROUTES ML ---

@bp.route('/api/recommend/crop', methods=['POST'])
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
        return jsonify(result), 200
    except ValueError:
        return jsonify({'error': 'Toutes les valeurs doivent être numériques'}), 400

@bp.route('/api/recommend/fertilizer', methods=['POST'])
def recommend_fertilizer():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'JSON vide'}), 400
        
    required_fields = ['culture', 'N', 'P', 'K']
    if not all(field in data for field in required_fields):
        return jsonify({'error': f'Les champs suivants sont requis : {required_fields}'}), 400
        
    try:
        culture = str(data['culture'])
        N = float(data['N'])
        P = float(data['P'])
        K = float(data['K'])
        
        result = recommander_engrais(culture, N, P, K)
        if 'error' in result:
            return jsonify(result), 404
        return jsonify(result), 200
    except ValueError:
        return jsonify({'error': 'N, P et K doivent être numériques'}), 400
