import json
import logging
from urllib.parse import parse_qs
from fastapi import APIRouter, Request, HTTPException
from app.processor.alexa_processor import AlexaProcessor
from app.processor.handlers.control import validate_stream_token
from app.services.access_log import AccessLog
from app.api.alexa_admin import store_token
from app.services.change_report import ChangeReportService

logger = logging.getLogger(__name__)

router = APIRouter()
processor = AlexaProcessor()


@router.post("/api/rtsp/auth")
async def handle_rtsp_auth(request: Request):
    """Prüft für MediaMTX, ob der Einmal-Token in der Stream-URL gültig ist."""
    body = await request.json()
    action = body.get("action")
    path = body.get("path")
    query_str = body.get("query", "")
    client_ip = body.get("ip", "?")

    # Lese-Zugriffe (read) nur mit gültigem 5-Minuten-Token erlauben
    if action == "read":
        params = parse_qs(query_str)
        token = params.get("token", [None])[0]

        if token and validate_stream_token(token):
            logger.info("🎥 RTSP AUTH OK | Pfad: %s | Client-IP: %s", path, client_ip)
            return {"status": "ok"}

        logger.warning("🚫 RTSP AUTH ABGELEHNT | Pfad: %s | Client-IP: %s | Query: %s", path, client_ip, query_str)
        raise HTTPException(status_code=401, detail="Invalid or expired stream token")

    # Falls MediaMTX intern selbst den Reolink-Stream abholt (publish) – nur aus lokalem Netz erlauben
    if action == "publish" and (client_ip.startswith("127.") or client_ip.startswith("172.") or client_ip.startswith("10.")):
        return {"status": "ok"}

    raise HTTPException(status_code=401, detail="Unauthorized RTSP action")


@router.post("/api/alexa/smart_home")
async def handle_alexa_smart_home(request: Request):
    payload = await request.json()

    directive = payload.get("directive", {})
    header = directive.get("header", {})
    namespace = header.get("namespace", "?")
    name = header.get("name", "?")
    endpoint = directive.get("endpoint", {})
    endpoint_id = endpoint.get("endpointId", "–")
    dir_payload = directive.get("payload", {})
    cookie = endpoint.get("cookie", {})  # Falls du dort den Klarnamen hinterlegt hast

    # 1. Routine-Requests (Polling & Discovery) ruhig loggen
    if namespace == "Alexa" and name == "ReportState":
        logger.debug("ALEXA POLLING: %s.%s → %s", namespace, name, endpoint_id)
    elif namespace == "Alexa.Discovery":
        logger.info("ALEXA DISCOVERY angefragt")
    else:
        # 2. ECHTER SCHALTBEFEHL: Gerät, Aktion und Parameter klar ausgeben
        device_name = cookie.get("friendlyName") or cookie.get("entity_id") or endpoint_id
        logger.info(
            "⚡ ALEXA SCHALTBEFEHL | Gerät: %s (ID: %s) | Aktion: %s.%s | Payload: %s",
            device_name,
            endpoint_id,
            namespace,
            name,
            json.dumps(dir_payload, ensure_ascii=False)
        )

    # Zugriff loggen
    AccessLog.get().log_access(namespace, endpoint_id)

    # Token speichern
    scope = endpoint.get("scope") or dir_payload.get("scope")
    if scope and scope.get("token"):
        store_token(scope["token"])
        ChangeReportService.get().set_token(scope["token"])

    if namespace == "Alexa" and name == "ReportState" and endpoint_id != "–":
        AccessLog.get().track_alexa_device(endpoint_id)

    response = await processor.process_request(payload)

    # Response bei Schaltbefehlen ebenfalls kurz bestätigen (inkl. Fehlerprüfung)
    if namespace not in ("Alexa", "Alexa.Discovery"):
        resp_header = response.get("event", {}).get("header", {})
        resp_name = resp_header.get("name", "?")
        if resp_name == "ErrorResponse":
            err = response.get("event", {}).get("payload", {})
            logger.error("❌ SCHALTFEHLER bei %s: %s", endpoint_id, err)
        else:
            logger.info("✅ SCHALTUNG OK: %s → %s", endpoint_id, resp_name)

    # StateReport & Discovery wie gehabt
    if namespace == "Alexa" and name == "ReportState":
        props = response.get("context", {}).get("properties", [])
        resp_name = response.get("event", {}).get("header", {}).get("name", "?")
        logger.debug("STATEREPORT RESPONSE [%s] header=%s props=%d data=%s", endpoint_id, resp_name, len(props), json.dumps(props)[:500])

    if namespace == "Alexa.Discovery":
        endpoints = response.get("event", {}).get("payload", {}).get("endpoints", [])
        ids = [e["endpointId"] for e in endpoints]
        logger.info("DISCOVERY RESPONSE: %d Geräte → %s", len(ids), ids[:5])

    return response
