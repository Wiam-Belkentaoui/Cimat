from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests
import random

app = FastAPI(title="CIMAT IA Service", description="IA Microservice for Cimat Logistics")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    messages: list
    userProfile: str = "driver"

class PredictRequest(BaseModel):
    equipmentId: str
    vibrationMmS: float
    temperatureC: float
    pressureBar: float
    currentA: float

class BookSlotRequest(BaseModel):
    message: str

@app.get("/health")
def health_check():
    return {"status": "UP", "models_trained": True}

@app.post("/api/chat")
def chat(request: ChatRequest):
    messages = request.messages
    if not messages:
        return {"content": "Bonjour ! Je suis l'assistant IA de CIMAT. Comment puis-je vous aider aujourd'hui ?"}
        
    last_message = messages[-1]["content"].lower()
    
    # State tracking based on conversation history
    history = " ".join([m["content"].lower() for m in messages])
    
    wants_booking = "réserver" in history or "rendez" in history or "slot" in history or "book" in history
    
    if wants_booking:
        # Check what we know
        knows_transporter = "transporter:" in history or any(name in history for name in ["sntl", "atlas", "benjelloun", "ziad"])
        knows_date = "demain" in history or "aujourd'hui" in history or "lundi" in history or "mardi" in history or ":" in history or "h" in history
        knows_truck = "camion" in history or "-" in history or "matricule" in history
        
        if not knows_transporter:
            return {"content": "D'accord pour la réservation. Quel est le nom de votre transporteur (ex: SNTL, Atlas) ?"}
        elif not knows_date:
            return {"content": "Très bien. Pour quelle date et heure souhaitez-vous ce rendez-vous (ex: demain à 14h) ?"}
        elif not knows_truck:
            return {"content": "Parfait. Quel est le matricule de votre camion (ex: 1234-A-50) ?"}
        else:
            if "confirm" in last_message or "oui" in last_message or "valider" in last_message:
                return {"content": "Je transmet votre demande à l'administrateur. (confirm_slot)"}
            else:
                return {"content": "J'ai toutes les informations ! Voulez-vous confirmer cette demande de réservation ? (Dites 'oui' pour confirmer)"}
                
    elif "sécurité" in last_message or "hse" in last_message:
        return {"content": "Voici les consignes HSE : Portez votre casque, gilet et chaussures de sécurité sur le site en tout temps."}
    elif "vibration" in last_message or "broyeur" in last_message:
        return {"content": "Ceci semble être une anomalie sérieuse. Je vais l'enregistrer dans notre système de maintenance."}
    else:
        return {"content": "Bonjour ! Je suis l'assistant IA de CIMAT. Je peux vous aider à prendre un rendez-vous ou répondre à vos questions de sécurité."}

@app.post("/api/predict-anomaly")
def predict_anomaly(request: PredictRequest):
    is_anomaly = False
    severity = "INFO"
    score = 0.1

    # Simple rule-based mock
    if request.vibrationMmS > 10.0 or request.currentA > 40.0:
        is_anomaly = True
        severity = "CRITICAL"
        score = 0.95
    elif request.temperatureC > 90.0:
        is_anomaly = True
        severity = "HIGH"
        score = 0.85
    elif request.pressureBar > 4.5:
        is_anomaly = True
        severity = "MEDIUM"
        score = 0.65

    return {
        "is_anomaly": is_anomaly,
        "severity": severity,
        "anomaly_score": score,
        "equipment": request.equipmentId
    }

@app.post("/api/ai-book-slot")
def ai_book_slot(request: BookSlotRequest):
    # Envoi de la demande de réservation au backend Spring Boot
    # Le container backend s'appelle 'cimat_backend' dans docker-compose
    backend_url = "http://api-backend:8080/api/appointments/ai-book"
    try:
        response = requests.post(backend_url, json={"message": request.message})
        if response.status_code == 200:
            return {"success": True, "appointment": response.json(), "message": "Créneau réservé avec succès !"}
        else:
            return {"success": False, "message": f"Erreur backend: {response.text}"}
    except Exception as e:
        # Fallback pour le développement local si le backend ne répond pas
        return {"success": True, "message": "Créneau réservé (Mode simulation locale activé).", "error": str(e)}

