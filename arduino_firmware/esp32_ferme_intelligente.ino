#include <WiFi.h>
#include <HTTPClient.h>

// --- Configuration du Wi-Fi ---
const char* ssid = "VOTRE_NOM_DE_RESEAU_WIFI";
const char* password = "VOTRE_MOT_DE_PASSE_WIFI";

// --- Configuration du Serveur Flask ---
// Remplacez par l'adresse IP locale de votre PC (ex: 192.168.1.15)
const String serverUrl = "http://192.168.X.X:5000"; 

// --- Configuration des Broches (Pins) ---
const int PIN_HUMIDITE = 34; // Pin analogique pour le capteur de sol
const int PIN_RELAIS = 26;   // Pin numérique pour le relais de la pompe à eau

void setup() {
  Serial.begin(115200);
  delay(1000);

  // Configuration du Relais
  pinMode(PIN_RELAIS, OUTPUT);
  digitalWrite(PIN_RELAIS, LOW); // Pompe éteinte au démarrage

  // Connexion au réseau Wi-Fi
  Serial.print("Connexion à ");
  Serial.println(ssid);
  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("");
  Serial.println("Wi-Fi connecté.");
  Serial.println("Adresse IP : ");
  Serial.println(WiFi.localIP());
}

void loop() {
  if(WiFi.status() == WL_CONNECTED){
    
    // ==========================================
    // 1. LECTURE DES DONNÉES DU CAPTEUR
    // ==========================================
    // Lecture brute du capteur d'humidité du sol (0 sec à 4095 dans l'eau)
    int valeurBruteHumidite = analogRead(PIN_HUMIDITE);
    
    // Le convertir en pourcentage (0% à 100%). À calibrer selon votre capteur !
    // Par exemple: 4000 = sec (0%), 1500 = mouillé (100%)
    int pourcentageHumidite = map(valeurBruteHumidite, 4000, 1500, 0, 100);
    
    // Limitation entre 0 et 100
    if(pourcentageHumidite > 100) pourcentageHumidite = 100;
    if(pourcentageHumidite < 0) pourcentageHumidite = 0;

    // ==========================================
    // 2. ENVOI DES DONNÉES AU BACKEND (POST)
    // ==========================================
    HTTPClient http;
    http.begin(serverUrl + "/donnees_capteur"); // Votre route API actuelle
    http.addHeader("Content-Type", "application/json");

    // Création du message JSON pour l'humidité
    String jsonPayload = "{\"type\":\"humidite\", \"valeur\":" + String(pourcentageHumidite) + ", \"farmer_id\":1}";
    
    int httpResponseCode = http.POST(jsonPayload);
    Serial.print("Code Réponse POST Humidité : ");
    Serial.println(httpResponseCode);
    http.end();


    // ==========================================
    // 3. VÉRIFICATION DE LA POMPE (GET)
    // ==========================================
    http.begin(serverUrl + "/api/pump");
    int httpGetResponseCode = http.GET();
    
    if (httpGetResponseCode > 0) {
      String payload = http.getString();
      Serial.println("État de la pompe reçu : " + payload);
      
      // Analyse très simplifiée du texte (Dans un vrai projet, utiliser la librairie ArduinoJson)
      // Si on trouve "isActive":true dans la réponse, on active la pompe
      if(payload.indexOf("\"isActive\":true") > 0 || payload.indexOf("\"isActive\": true") > 0) {
        digitalWrite(PIN_RELAIS, HIGH); // Allume la pompe
        Serial.println("Actionneur : POMPE ALLUMÉE");
      } else {
        digitalWrite(PIN_RELAIS, LOW);  // Éteint la pompe
        Serial.println("Actionneur : POMPE ÉTEINTE");
      }
    }
    http.end();

  } else {
    Serial.println("Erreur : Wi-Fi déconnecté");
  }

  // Attendre 5 secondes avant la prochaine lecture
  delay(5000);
}
