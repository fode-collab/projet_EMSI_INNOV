from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from config import Config
import os

db = SQLAlchemy()
migrate = Migrate()

def create_app(config_class=Config):
    app = Flask(__name__)
    CORS(app)
    app.config.from_object(config_class)

    db.init_app(app)
    migrate.init_app(app, db)

    # S'assurer que le dossier des uploads existe
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    # Enregistrement des routes (Blueprints)
    from app.routes import bp as main_bp
    app.register_blueprint(main_bp)

    return app
