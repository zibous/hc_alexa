FROM hc-python-base:py312

# Labels
LABEL maintainer="Peter Siebler <peter.siebler@gmail.com>" \
      application="Alexa Smart Home Controller" \
      version="1.0.0" \
      com.centurylinklabs.watchtower.enable="false" \
      dockhand.check-update="false" \
      dockhand.ignore="true"

# Build-Werkzeuge nur für Abhängigkeiten dieses Dienstes.
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    python3-dev \
    && rm -rf /var/lib/apt/lists/*

# Python-Abhängigkeiten
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Anwendung kopieren (data, logs, frontend kommen per Volume)
COPY app/ app/

# Healthcheck
HEALTHCHECK --interval=60s --timeout=5s --retries=3 \
    CMD curl -sf http://localhost:5018/health || exit 1

# Starten
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "5018"]
