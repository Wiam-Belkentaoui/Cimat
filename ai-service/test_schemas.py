import pytest
from pydantic import ValidationError
from datetime import date, time, timedelta
from schemas import AppointmentCreate

def test_valid_appointment():
    # Arrange
    valid_date = date.today() + timedelta(days=2)
    if valid_date.weekday() == 6: # Ensure not sunday
        valid_date += timedelta(days=1)
        
    app = AppointmentCreate(
        full_name="Test User",
        phone_number="0600000000",
        service_type="CPJ45",
        requested_date=valid_date,
        requested_time=time(10, 0),
        language="fr"
    )
    assert app.full_name == "Test User"
    assert app.source == "ASSISTANT_AI"

def test_invalid_phone():
    with pytest.raises(ValidationError):
        AppointmentCreate(
            full_name="Test User",
            phone_number="12345",
            service_type="CPJ45",
            requested_date=date.today() + timedelta(days=1),
            requested_time=time(10, 0)
        )

def test_past_date():
    with pytest.raises(ValidationError):
        AppointmentCreate(
            full_name="Test User",
            phone_number="0600000000",
            service_type="CPJ45",
            requested_date=date.today() - timedelta(days=1),
            requested_time=time(10, 0)
        )

def test_future_limit_date():
    with pytest.raises(ValidationError):
        AppointmentCreate(
            full_name="Test User",
            phone_number="0600000000",
            service_type="CPJ45",
            requested_date=date.today() + timedelta(days=31),
            requested_time=time(10, 0)
        )

def test_sunday_date():
    # Find next sunday
    d = date.today()
    while d.weekday() != 6:
        d += timedelta(days=1)
        
    with pytest.raises(ValidationError):
        AppointmentCreate(
            full_name="Test User",
            phone_number="0600000000",
            service_type="CPJ45",
            requested_date=d,
            requested_time=time(10, 0)
        )

def test_invalid_saturday_time():
    # Find next saturday
    d = date.today()
    while d.weekday() != 5:
        d += timedelta(days=1)
        
    with pytest.raises(ValidationError):
        AppointmentCreate(
            full_name="Test User",
            phone_number="0600000000",
            service_type="CPJ45",
            requested_date=d,
            requested_time=time(15, 0) # Outside 07h-14h
        )

def test_invalid_weekday_time():
    # Find next monday
    d = date.today()
    while d.weekday() != 0:
        d += timedelta(days=1)
        
    with pytest.raises(ValidationError):
        AppointmentCreate(
            full_name="Test User",
            phone_number="0600000000",
            service_type="CPJ45",
            requested_date=d,
            requested_time=time(5, 0) # Outside 06h-20h
        )
