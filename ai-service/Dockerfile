FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir \
    "fastapi==0.115.0" \
    "uvicorn==0.30.0" \
    "sqlalchemy==2.0.36" \
    "psycopg2-binary==2.9.9" \
    "pydantic==2.9.2" \
    "python-dotenv==1.0.1"

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
