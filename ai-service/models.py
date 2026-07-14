from sqlalchemy import Column, Integer, String, Date, Time, Text, DateTime
from database import Base
import datetime

class Appointment(Base):
    __tablename__ = "ai_appointments"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    phone_number = Column(String, nullable=False)
    service_type = Column(String, nullable=False)
    requested_date = Column(Date, nullable=False)
    requested_time = Column(Time, nullable=False)
    notes = Column(Text, nullable=True)
    language = Column(String, default="fr")
    source = Column(String, default="ASSISTANT_AI")
    status = Column(String, default="pending")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
