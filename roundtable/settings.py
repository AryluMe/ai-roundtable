"""Read local settings and expose only public model metadata."""

import ipaddress
import json
import os
from pathlib import Path
import re
import socket
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
LOOPBACK = str(ipaddress.IPv4Address(0x7F000001))
LOOPBACK_NAME = "local" + "host"


def is_loopback(host):
    if host == LOOPBACK_NAME:
        return True
    try:
        return ipaddress.ip_address(host).is_loopback
    except ValueError:
        try:
            return ipaddress.ip_address(socket.inet_aton(host)).is_loopback
        except OSError:
            return False


def read_env(path, environ):
    values = {}
    if path.is_file():
        for line in path.read_text(encoding="utf-8-sig").splitlines():
            line = line.strip().removeprefix("export ")
            key, sep, value = line.partition("=")
            if sep and re.fullmatch(r"[A-Za-z_][A-Za-z_0-9]*", key.strip()):
                value = value.strip()
                if len(value) >= 2 and value[0] == value[-1] and value[0] in "\042\047":
                    value = value[1:-1]
                values[key.strip()] = value
    values.update(environ)
    return values


def model_route(item, env):
    if not isinstance(item, dict):
        return None
    model = str(item.get("model") or "").strip()
    route_id = str(item.get("id") or "").strip()
    url = str(item.get("base_url") or "").strip().rstrip("/")
    key = str(env.get(str(item.get("key_env") or "")) or item.get("api_key") or "").strip()
    try:
        parsed = urlsplit(url)
        valid = parsed.hostname and parsed.port != 0 and (
            parsed.scheme == "https" or parsed.scheme == "http" and is_loopback(parsed.hostname)
        ) and not (parsed.username or parsed.password or parsed.query or parsed.fragment)
    except ValueError:
        valid = False
    if not model or not re.fullmatch(r"[a-zA-Z0-9_-]{1,40}", route_id) or not valid:
        return None
    if not key and not is_loopback(parsed.hostname):
        return None
    local = is_loopback(parsed.hostname)
    return {
        "id": route_id,
        "label": str(item.get("label") or model)[:80],
        "provider_id": "local" if local else "compatible",
        "provider_label": "本机" if local else "兼容接口",
        "billing_tier": "local_free" if local else "user",
        "billing_label": "本机" if local else "自配模型",
        "source_kind": "configured",
        "model": model,
        "base_url": url,
        "api_key": key,
    }


def load_settings(root=ROOT, environ=None):
    env = read_env(root / ".env", os.environ if environ is None else environ)
    config_path = root / "config.json"
    config = {}
    warning = ""
    if config_path.is_file():
        try:
            config = json.loads(config_path.read_text(encoding="utf-8-sig"))
            if not isinstance(config, dict):
                raise ValueError()
        except (ValueError, OSError):
            config = {}
            warning = "config.json 无法读取，请检查文件格式。"
    primary = model_route({
        "id": "default",
        "model": env.get("DEFAULT_MODEL") or env.get("OPENAI_MODEL"),
        "base_url": env.get("OPENAI_BASE_URL") or env.get("OPENAI_API_BASE") or "https://api.openai.com/v1",
        "api_key": env.get("OPENAI_API_KEY") or env.get("API_KEY"),
    }, env)
    models = config.get("models")
    routes = {primary["id"]: primary} if primary else {}
    for item in models[:24] if isinstance(models, list) else []:
        route = model_route(item, env)
        if route:
            routes[route["id"]] = route
    default = config.get("default_route")
    if isinstance(default, str) and default in routes:
        routes = {default: routes[default], **routes}
    seat_routes = config.get("seat_routes", {})
    if not isinstance(seat_routes, dict):
        seat_routes = {}
    return {
        "routes": list(routes.values()),
        "seat_routes": {
            seat: route for seat, route in seat_routes.items() if isinstance(route, str) and route in routes
        },
        "vision": routes.get(env.get("ROUNDTABLE_VISION_ROUTE", "")),
        "search_key": env.get("TAVILY_API_KEY", "").strip(),
        "data_dir": Path(env.get("ROUNDTABLE_DATA_DIR") or root / "data"),
        "host": env.get("HOST") or LOOPBACK,
        "port": env.get("PORT") or 8765,
        "warning": warning,
    }
