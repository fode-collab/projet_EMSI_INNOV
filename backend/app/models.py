from datetime import datetime, timezone
from app import db

class Farmer(db.Model):
    __tablename__ = 'farmers'
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(100), nullable=False)
    location_gps = db.Column(db.String(100), nullable=True) # Format ex: 'lat,lng'

    # Relations avec les autres modèles
    capteurs = db.relationship('CapteurIoT', backref='farmer', lazy='dynamic', cascade='all, delete-orphan')
    images = db.relationship('ImageSol', backref='farmer', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'nom': self.nom,
            'location_gps': self.location_gps
        }

    def __repr__(self):
        return f'<Farmer {self.nom}>'

class CapteurIoT(db.Model):
    __tablename__ = 'capteurs_iot'
    id = db.Column(db.Integer, primary_key=True)
    type = db.Column(db.String(50), nullable=False) # ex: 'temperature', 'humidite'
    valeur = db.Column(db.Float, nullable=False)
    date = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    farmer_id = db.Column(db.Integer, db.ForeignKey('farmers.id'), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'type': self.type,
            'valeur': self.valeur,
            'date': self.date.isoformat() if self.date else None,
            'farmer_id': self.farmer_id
        }

    def __repr__(self):
        return f'<CapteurIoT {self.type}: {self.valeur}>'

class ImageSol(db.Model):
    __tablename__ = 'images_sol'
    id = db.Column(db.Integer, primary_key=True)
    chemin_fichier = db.Column(db.String(255), nullable=False)
    resultat_analyse = db.Column(db.Text, nullable=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey('farmers.id'), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'chemin_fichier': self.chemin_fichier,
            'resultat_analyse': self.resultat_analyse,
            'farmer_id': self.farmer_id
        }

    def __repr__(self):
        return f'<ImageSol id: {self.id}>'
