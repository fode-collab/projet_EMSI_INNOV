from app import create_app, db
from app.models import Farmer, CapteurIoT, ImageSol

app = create_app()

@app.shell_context_processor
def make_shell_context():
    return {'db': db, 'Farmer': Farmer, 'CapteurIoT': CapteurIoT, 'ImageSol': ImageSol}

if __name__ == '__main__':
    # host='0.0.0.0' permet à l'ESP32 d'accéder au serveur via l'IP locale du PC
    # port=5000 est le port par défaut utilisé par ton ESP32
    app.run(debug=True, host='0.0.0.0', port=5000)
