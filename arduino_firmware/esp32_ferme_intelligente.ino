#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

// --- Configuration du Wi-Fi ---
const char* ssid = "La_Fibre_dOrange_1852";
const char* password = "ZXUD2959CHCGGFPK49";

// --- Configuration du Serveur Flask ---
const String serverUrl = "http://192.168.11.104:5000"; 

// --- Configuration des Broches ---
const int PIN_RELAIS = 18;    
const int PIN_HUMIDITE = 34;  
const int PIN_DHT = 15;       

#define DHTTYPE DHT11
DHT dht(PIN_DHT, DHTTYPE);

unsigned long dernierEnvoiCapteurs = 0;
const unsigned long intervalleCapteurs = 2000; // 2 secondes

void setup() {
  Serial.begin(115200);
  dht.begin();
  pinMode(PIN_RELAIS, OUTPUT);
  digitalWrite(PIN_RELAIS, LOW);

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connecté !");
  randomSeed(analogRead(0));
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    unsigned long tempsActuel = millis();

    // 1. GESTION DE LA POMPE PHYSIQUE
    checkPumpStatus();

    // 2. LECTURE ET ENVOI DES DONNÉES
    if (tempsActuel - dernierEnvoiCapteurs >= intervalleCapteurs) {
      dernierEnvoiCapteurs = tempsActuel;

      // --- LECTURE RÉELLE DES CAPTEURS ---
      float temp_air = dht.readTemperature();
      float hum_air = dht.readHumidity();
      int hum_sol = map(analogRead(PIN_HUMIDITE), 4000, 1500, 0, 100);
      hum_sol = constrain(hum_sol, 0, 100);

      // --- VALEURS ALÉATOIRES POUR NPK (Car pas de capteur physique) ---
      int N = random(20, 120); 
      int P = random(10, 60);  
      int K = random(10, 60);  
      float ph = random(55, 75) / 10.0;
      int rain = random(50, 250);

      Serial.println("\n--- NOUVELLE LECTURE ---");
      Serial.print("Temperature Air: "); Serial.print(temp_air); Serial.println(" *C");
      Serial.print("Humidite Air: "); Serial.print(hum_air); Serial.println(" %");
      Serial.print("Humidite Sol: "); Serial.print(hum_sol); Serial.println(" %");
      Serial.print("Nutriments NPK: "); Serial.printf("N:%d, P:%d, K:%d\n", N, P, K);
      Serial.println("------------------------");

      // Envoi au serveur pour le Dashboard
      sendDataToServer(temp_air, hum_air, hum_sol, N, P, K, ph, rain);
    }
  } else {
    WiFi.begin(ssid, password);
  }
  delay(500);
}

void sendDataToServer(float t, float ha, int hs, int n, int p, int k, float ph, int rain) {
  HTTPClient http;
  http.begin(serverUrl + "/api/data");
  http.addHeader("Content-Type", "application/json");

  String json = "{\"temp_air\":" + String(t) + ",\"hum_air\":" + String(ha) + 
                ",\"hum_sol\":" + String(hs) + ",\"N\":" + String(n) + 
                ",\"P\":" + String(p) + ",\"K\":" + String(k) + 
                ",\"ph\":" + String(ph) + ",\"rainfall\":" + String(rain) + ",\"farmer_id\":1}";

  http.POST(json);
  http.end();
}

void checkPumpStatus() {
  HTTPClient http;
  http.begin(serverUrl + "/api/pump");
  if (http.GET() > 0) {
    String payload = http.getString();
    // On allume la pompe si l'API dit qu'elle est active
    if (payload.indexOf("\"isActive\":true") > 0 || payload.indexOf("\"isActive\": true") > 0) {
      digitalWrite(PIN_RELAIS, HIGH);
    } else {
      digitalWrite(PIN_RELAIS, LOW);
    }
  }
  http.end();
}
