#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

// --- Configuration du Wi-Fi ---
const char* ssid = "La_Fibre_dOrange_1852";
const char* password = "ZXUD2959CHCGGFPK49";

// --- Configuration du Serveur Flask ---
// Remplacez par l'adresse IP locale de votre PC (ex: 192.168.1.15)
const String serverUrl = "http://192.168.11.104:5000"; 

// --- Configuration des Broches (Pins) ---
const int PIN_RELAIS = 18;    // Pompe à eau sur GPIO 18
const int PIN_HUMIDITE = 34;  // Capteur de sol sur GPIO 34
const int PIN_DHT = 15;       // Capteur DHT11 sur GPIO 15

// --- Configuration DHT ---
#define DHTTYPE DHT11
DHT dht(PIN_DHT, DHTTYPE);

void setup() {
  Serial.begin(115200);
  delay(1000);

  // Initialisation DHT
  dht.begin();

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

  // Rappel Montage
  Serial.println("\n--- RAPPEL MONTAGE PHYSIQUE ---");
  Serial.println("V5 ESP32 -> Ligne Rouge (+)");
  Serial.println("GND ESP32 -> Ligne Bleue (-)");
  Serial.println("Relais (S) -> G18");
  Serial.println("DHT11 (S) -> G15");
  Serial.println("Humidité Sol (AO) -> G34");
  Serial.println("-------------------------------\n");
}

void loop() {
  if(WiFi.status() == WL_CONNECTED){
    
    // ==========================================
    // 1. LECTURE DES DONNÉES DES CAPTEURS
    // ==========================================
    
    // Lecture Air (DHT11)
    float temp_air = dht.readTemperature();
    float hum_air = dht.readHumidity();

    // Lecture Sol (Capteur analogique)
  if (WiFi.status() == WL_CONNECTED) {
    unsigned long tempsActuel = millis();

    // --- 1. VÉRIFICATION DE LA POMPE (Toutes les 500ms pour être réactif) ---
    HTTPClient http;
    http.begin(serverUrl + "/api/pump");
    http.setTimeout(2000); 
    int httpGetCode = http.GET();
    
    if (httpGetCode > 0) {
      String payload = http.getString();
      
      // Sécurité locale : On lit l'humidité pour vérifier si on peut allumer
      int valeurBrute = analogRead(PIN_HUMIDITE);
      int hum_sol = map(valeurBrute, 4000, 1500, 0, 100);
      hum_sol = constrain(hum_sol, 0, 100);

      // Logique : ON seulement si le serveur dit OUI et que l'humidité est <= 15
      if ((payload.indexOf("\"isActive\":true") > 0 || payload.indexOf("\"isActive\": true") > 0) && hum_sol <= 15) {
        digitalWrite(PIN_RELAIS, HIGH);
      } else {
        digitalWrite(PIN_RELAIS, LOW); // OFF immédiat si bouton cliqué ou humidité OK
      }
    }
    http.end();

    // --- 2. ENVOI DES DONNÉES CAPTEURS (Toutes les 5 secondes) ---
    if (tempsActuel - dernierEnvoiCapteurs >= intervalleCapteurs) {
      dernierEnvoiCapteurs = tempsActuel;

      float temp_air = dht.readTemperature();
      float hum_air = dht.readHumidity();
      int valeurBrute = analogRead(PIN_HUMIDITE);
      int hum_sol = map(valeurBrute, 4000, 1500, 0, 100);
      hum_sol = constrain(hum_sol, 0, 100);

      http.begin(serverUrl + "/api/data");
      http.addHeader("Content-Type", "application/json");
      
      String json = "{\"temp_air\":" + String(temp_air) + 
                    ",\"hum_air\":" + String(hum_air) + 
                    ",\"hum_sol\":" + String(hum_sol) + 
                    ",\"farmer_id\":1}";
      
      http.POST(json);
      http.end();
      
      Serial.printf("Données envoyées - Sol: %d%% | T: %.1f | H: %.1f\n", hum_sol, temp_air, hum_air);
    }

  } else {
    Serial.println("Wi-Fi déconnecté !");
  }

  delay(500); // Délai minimal pour ne pas saturer l'ESP32
}
