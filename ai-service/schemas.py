from pydantic import BaseModel, Field, validator
from typing import Optional
from datetime import date, time, datetime, timedelta
import re

class AppointmentCreate(BaseModel):
    full_name: str
    phone_number: str
    service_type: str = Field(..., pattern="^(CPJ35|CPJ45|CPJ45_PM|CLINKER|VISITE|CONSULTATION)$")
    requested_date: date
    requested_time: time
    notes: Optional[str] = None
    language: str = Field("fr", pattern="^(fr|en|ar)$")
    source: str = "ASSISTANT_AI"

    @validator("phone_number")
    def validate_phone(cls, v):
        if not re.match(r"^(\+212|0)[5-7]\d{8}$", v):
            raise ValueError("Numéro de téléphone invalide. Doit être au format +212XXXXXXXXX ou 0XXXXXXXXX")
        return v

    @validator("requested_date")
    def validate_date(cls, v):
        today = date.today()
        if v < today:
            raise ValueError("La date ne peut pas être dans le passé")
        if v > today + timedelta(days=30):
            raise ValueError("La date ne peut pas dépasser 30 jours dans le futur")
        if v.weekday() == 6: # Sunday
            raise ValueError("Le dimanche n'est pas un jour ouvré")
        return v

    @validator("requested_time")
    def validate_time(cls, v, values):
        if 'requested_date' not in values:
            return v
        req_date = values['requested_date']
        is_saturday = req_date.weekday() == 5
        
        if is_saturday:
            if not (time(7, 0) <= v <= time(14, 0)):
                raise ValueError("Les horaires du samedi sont de 07h00 à 14h00")
        else:
            if not (time(6, 0) <= v <= time(20, 0)):
                raise ValueError("Les horaires en semaine sont de 06h00 à 20h00")
        return v

class AppointmentResponse(AppointmentCreate):
    id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class AppointmentUpdate(BaseModel):
    status: str = Field(..., pattern="^(accepted|modified|refused|pending)$")
