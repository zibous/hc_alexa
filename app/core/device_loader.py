import os
import yaml
from typing import List
from app.models.device import DeviceConfig
from app.config.settings import settings

_cache: List[DeviceConfig] = []
_last_mtime: float = 0


def load_devices() -> List[DeviceConfig]:
    """Lädt devices.yaml – automatischer Reload bei Dateiänderung und löst ${VAR} aus .env auf."""
    global _cache, _last_mtime

    path = settings.DEVICES_YAML_PATH
    try:
        mtime = os.path.getmtime(path)
    except OSError:
        return _cache

    if mtime != _last_mtime:
        # Alle Werte aus pydantic settings in os.environ spiegeln, damit expandvars sie findet
        for key, val in settings.model_dump().items():
            if val is not None and key not in os.environ:
                os.environ[key] = str(val)

        with open(path, "r", encoding="utf-8") as f:
            raw_yaml = f.read()
            expanded_yaml = os.path.expandvars(raw_yaml)
            data = yaml.safe_load(expanded_yaml)
            _cache = [DeviceConfig(**d) for d in data]
        _last_mtime = mtime

    return _cache
