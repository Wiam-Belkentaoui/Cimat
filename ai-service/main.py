from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

import models, schemas, database
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="CIMAT AI Appointments Service")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_APPOINTMENTS_PER_DAY = 80

@app.post("/api/appointments", response_model=schemas.AppointmentResponse, status_code=status.HTTP_201_CREATED)
def create_appointment(appointment: schemas.AppointmentCreate, db: Session = Depends(get_db)):
    # Check limit per day
    daily_count = db.query(models.Appointment).filter(models.Appointment.requested_date == appointment.requested_date).count()
    if daily_count >= MAX_APPOINTMENTS_PER_DAY:
        raise HTTPException(status_code=400, detail="Limite de 80 rendez-vous par jour atteinte pour cette date.")

    db_appointment = models.Appointment(**appointment.dict())
    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    return db_appointment

@app.get("/api/appointments", response_model=List[schemas.AppointmentResponse])
def get_appointments(db: Session = Depends(get_db)):
    return db.query(models.Appointment).order_by(models.Appointment.requested_date.asc(), models.Appointment.requested_time.asc()).all()

@app.get("/api/appointments/accepted", response_model=List[schemas.AppointmentResponse])
def get_accepted_appointments(db: Session = Depends(get_db)):
    return db.query(models.Appointment).filter(models.Appointment.status == "accepted").order_by(models.Appointment.requested_date.asc(), models.Appointment.requested_time.asc()).all()

@app.patch("/api/appointments/{appointment_id}", response_model=schemas.AppointmentResponse)
def update_appointment_status(appointment_id: int, update: schemas.AppointmentUpdate, db: Session = Depends(get_db)):
    db_appointment = db.query(models.Appointment).filter(models.Appointment.id == appointment_id).first()
    if not db_appointment:
        raise HTTPException(status_code=404, detail="Rendez-vous introuvable")
    
    db_appointment.status = update.status
    db.commit()
    db.refresh(db_appointment)
    return db_appointment

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
