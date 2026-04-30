import pandas as pd
import pickle
from sklearn.ensemble import RandomForestClassifier
import os

print("Chargement du dataset...")
df = pd.read_csv('../Data-processed/crop_recommendation.csv')
X = df[['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']]
y = df['label']

print("Entraînement du modèle RandomForest...")
model = RandomForestClassifier(n_estimators=20, random_state=42)
model.fit(X, y)

print("Sauvegarde du modèle...")
os.makedirs('models', exist_ok=True)
with open('models/RandomForest.pkl', 'wb') as f:
    pickle.dump(model, f)

print("Modèle ré-entraîné et sauvegardé avec succès avec votre version de scikit-learn !")
