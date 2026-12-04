"""Run the standalone roundtable and serve its built frontend."""

import argparse
from contextlib import closing
import html
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
import re
import secrets
import socket
import sqlite3
import time
from urllib.parse import unquote, urlsplit

from roundtable.engine import Engine, EngineError, LIMITS, complete, public_route
from roundtable.materials import MaterialError, extract_material, search_web
from roundtable.personas import (
    COUNCIL_SQUADS, PERSONA_DISCLAIMER, PERSONA_GROUPS, PERSONA_PRESETS,
    build_distill_messages, custom_persona, parse_distill_response,
)
from roundtable.settings import ROOT, is_loopback, load_settings


MAX_BODY = 2 * 1024 * 1024
ROOM_PATH = re.compile(r"/api/sessions/(council-[0-9a-f]{32})(?:/([a-z0-9/_-]+))?")
SHARE_PATH = re.compile(r"/share/([A-Za-z0-9_-]{32})")
CSP = ("default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
       "img-src 'self' data:; font-src 'self'; connect-src 'self'; "
       "base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
SHARE_CSP = "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"


def render_share(room):
    def prose(text):
        return "<p>" + html.escape(str(text or "")) + "</p>"

    title = html.escape(room["topic"], quote=True)
    body = []
    opening = room.get("opening") or {}
    if opening.get("status") == "succeeded":
        body.append("<h2>主持开场</h2>" + prose(opening.get("text")))
    body.append("<h2>圆桌发言</h2>")
    for message in room.get("messages", []):
        text = message.get("display_content") or message.get("content")
        if message.get("status") == "succeeded" and text:
            name = html.escape(message["speaker_name"])
            body.append(f"<h3>{name}</h3>{prose(text)}")
    summary = room.get("summary") or {}
    if summary.get("status") == "succeeded":
        body.append("<h2>主持总结</h2>" + prose(summary.get("verdict")))
        for key, label in (("divergences", "分歧"), ("consensuses", "共识"), ("questions", "待解问题")):
            items = summary.get(key) or []
            if not items:
                continue
            body.append(f"<h3>{label}</h3>")
            for item in items:
                if isinstance(item, dict):
                    body.append(prose(item.get("point") or item.get("title") or item.get("topic")))
                    for side in item.get("sides") or []:
                        if isinstance(side, dict):
                            body.append(prose(side.get("stance") or side.get("argument") or side.get("text")))
                    for side in (item.get("side_a"), item.get("side_b")):
                        if isinstance(side, dict):
                            body.append(prose(side.get("stance") or side.get("argument") or side.get("text")))
                    body.append(prose(item.get("crux")))
                else:
                    body.append(prose(item))
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>{title} · AI 圆桌讨论室</title><style>
:root{{color-scheme:light dark}}body{{font:17px/1.72 system-ui,sans-serif;max-width:46rem;
margin:3rem auto;padding:0 1.3rem}}h1,h2,h3{{line-height:1.25;overflow-wrap:anywhere}}
p{{white-space:pre-wrap;overflow-wrap:anywhere}}small,footer{{opacity:.75}}
h2,footer{{border-top:1px solid #8885;padding-top:1.1rem;margin-top:2rem}}
</style></head><body><main><small>AI 圆桌讨论室 · 只读摘录</small>
<h1>{title}</h1>{"".join(body)}</main><footer>{html.escape(PERSONA_DISCLAIMER)}</footer></body></html>"""


class RoundtableServer(ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self, address, settings, dist=ROOT / "dist"):
        if ":" in address[0]:
            self.address_family = socket.AF_INET6
        super().__init__(address, Handler)
        self.settings = settings.copy()
        self.dist = Path(dist).resolve()
        self.only_loopback = is_loopback(self.server_address[0])
        data_dir = Path(settings["data_dir"])
        data_dir.mkdir(parents=True, exist_ok=True)
        self.database = data_dir / "roundtable.sqlite3"
        with closing(self.connect()) as db, db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS personas (id TEXT PRIMARY KEY, body TEXT NOT NULL);
                CREATE TABLE IF NOT EXISTS shares (
                    code TEXT PRIMARY KEY, room_id TEXT UNIQUE NOT NULL, body TEXT NOT NULL,
                    created_at TEXT NOT NULL, view_count INTEGER NOT NULL DEFAULT 0
                );
            """)
        self.settings["personas"] = self.personas
        if settings["search_key"]:
            self.settings["search"] = lambda query: search_web(query, api_key=settings["search_key"])
        self.engine = Engine(data_dir, self.settings)

    def connect(self):
        return sqlite3.connect(self.database, timeout=8)

    def custom_personas(self):
        with closing(self.connect()) as db:
            return [json.loads(row[0]) for row in db.execute("SELECT body FROM personas ORDER BY rowid")]

    def personas(self):
        return [*PERSONA_PRESETS, *self.custom_personas()]

    def server_close(self):
        engine = getattr(self, "engine", None)
        if engine is not None:
            engine.shutdown()
        super().server_close()


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def setup(self):
        super().setup()
        self.connection.settimeout(15)

    def log_message(self, _format, *_args):
        pass

    def response_headers(self, status, content_type, *, csp=CSP, length=None, cache="no-store"):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy", csp)
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Cache-Control", cache)
        if length is not None:
            self.send_header("Content-Length", str(length))
        self.end_headers()

    def payload(self, status, body, content_type, **options):
        if isinstance(body, str):
            body = body.encode("utf-8")
        self.response_headers(status, content_type, length=len(body), **options)
        if self.command != "HEAD":
            self.wfile.write(body)

    def response(self, result, status=200):
        self.payload(status, json.dumps(result, ensure_ascii=False), "application/json; charset=utf-8")

    def json_body(self):
        if self.headers.get_content_type() != "application/json":
            raise EngineError("请求需要 application/json。", 415)
        try:
            size = int(self.headers.get("Content-Length", ""))
        except ValueError:
            raise EngineError("缺少有效的请求长度。", 411) from None
        if not 0 < size <= MAX_BODY:
            raise EngineError("请求为空或超过大小上限。", 413)
        raw = self.rfile.read(size)
        try:
            body = json.loads(raw)
            if not isinstance(body, dict):
                raise ValueError()
        except (ValueError, UnicodeError):
            raise EngineError("请求需要 JSON 对象。", 400) from None
        return body

    def validate_request(self):
        hosts = self.headers.get_all("Host", [])
        if len(hosts) != 1:
            raise EngineError("需要有效的 Host。", 400)
        host = hosts[0]
        try:
            parsed = urlsplit("//" + host)
            valid = bool(parsed.hostname and not (
                parsed.path or parsed.query or parsed.fragment or parsed.username or parsed.password
            ))
            target_port = parsed.port
        except ValueError:
            valid = False
        if not valid or self.server.only_loopback and (
            not is_loopback(parsed.hostname) or (target_port or 80) != self.server.server_port
        ):
            raise EngineError("当前地址不接受该 Host。", 403)
        if self.command == "POST":
            origin = self.headers.get("Origin")
            if self.headers.get("Sec-Fetch-Site") == "cross-site" or (
                origin and origin not in {f"http://{host}", f"https://{host}"}
            ):
                raise EngineError("当前地址不接受跨站写入。", 403)

    def dispatch(self):
        try:
            self.validate_request()
            path = urlsplit(self.path).path
            if path.startswith("/api/"):
                self.api(path)
            elif self.command == "POST":
                raise EngineError("接口不存在。", 404)
            else:
                self.static(path)
        except (BrokenPipeError, ConnectionResetError, TimeoutError):
            self.close_connection = True
        except (EngineError, MaterialError, ValueError) as error:
            self.close_connection = True
            self.response({"error": str(error)}, getattr(error, "status", 400))
        except sqlite3.OperationalError:
            self.close_connection = True
            self.response({"error": "资料库暂时无法使用，请稍后重试。"}, 503)

    def do_GET(self):
        self.dispatch()

    def do_HEAD(self):
        self.dispatch()

    def do_POST(self):
        self.dispatch()

    def config(self):
        settings = self.server.settings
        routes = settings["routes"]
        sessions = self.server.engine.list_sessions()
        active = [
            room for room in sessions if room["status"] in ("running", "pausing", "waiting_user")
        ]
        return {
            "ready": bool(routes),
            "status_message": settings["warning"] or (
                "讨论模型已配置。" if routes else "尚未配置讨论模型。可先打开精选演示样片，或按 README 编辑 .env 后重启。"
            ),
            "routes": [public_route(route) for route in routes],
            "presets": PERSONA_PRESETS,
            "custom_personas": self.server.custom_personas(),
            "persona_groups": PERSONA_GROUPS,
            "squads": COUNCIL_SQUADS,
            "seat_routes": settings["seat_routes"],
            "limits": LIMITS,
            "disclaimer": PERSONA_DISCLAIMER,
            "capabilities": {"vision": bool(settings["vision"]), "web_search": bool(settings["search_key"])},
            "active_sessions": active,
            "active_session_count": sum(room["status"] in ("running", "pausing") for room in active),
            "active_session": active[0] if active else None,
            "total_sessions": len(sessions),
        }

    def api(self, path):
        engine = self.server.engine
        match = ROOM_PATH.fullmatch(path)
        if self.command != "POST":
            if path == "/api/health":
                return self.response({"ok": True})
            if path == "/api/config":
                return self.response(self.config())
            if path == "/api/sessions":
                return self.response({"items": engine.list_sessions()})
            if match and match[2] is None:
                return self.response(self.detail(match[1]))
            if match and match[2] == "events" and self.command == "GET":
                return self.events(match[1])
            raise EngineError("接口不存在。", 404)

        body = self.json_body()
        if path == "/api/sessions":
            return self.response(engine.create(body), 201)
        if path == "/api/materials/extract":
            route = self.server.settings["vision"]
            vision = (lambda messages: complete(route, messages, max_tokens=850)) if route else None
            return self.response({"material": extract_material(body, vision=vision)})
        if path == "/api/personas/distill":
            return self.response(self.distill(body))
        if path == "/api/personas":
            persona = custom_persona(body)
            with closing(self.server.connect()) as db, db:
                db.execute("INSERT INTO personas VALUES (?, ?)", (persona["id"], json.dumps(persona)))
            return self.response(persona, 201)
        if path == "/api/personas/delete":
            with closing(self.server.connect()) as db, db:
                deleted = db.execute("DELETE FROM personas WHERE id = ?", (str(body.get("id") or ""),))
            return self.response({"deleted": bool(deleted.rowcount)})
        if match and match[2]:
            room_id, action = match.groups()
            if action in ("share", "share/create", "share/revoke"):
                return self.response(self.share(room_id, action))
            result = engine.action(room_id, action, body)
            if action == "delete":
                with closing(self.server.connect()) as db, db:
                    db.execute("DELETE FROM shares WHERE room_id = ?", (room_id,))
            else:
                result["active_share"] = self.share_metadata(room_id)
            return self.response(result)
        raise EngineError("接口不存在。", 404)

    def distill(self, body):
        name = str(body.get("name") or "").strip()[:48]
        if not name:
            raise EngineError("请填写角色名称。")
        requested = body.get("route_id")
        route = next(
            (r for r in self.server.settings["routes"] if not requested or r["id"] == requested), None
        )
        if not route:
            raise EngineError("请先配置可用的讨论模型。", 503)
        result = {"status": "disabled", "sources": [], "message": ""}
        if body.get("web_search") is True:
            search = self.server.settings.get("search")
            if search is None:
                raise EngineError("尚未配置联网检索，请先填写 TAVILY_API_KEY。")
            result = search(name)
        sources = result["sources"]
        snippets = "\n".join(f"{s['title']} {s.get('summary', '')}" for s in sources)
        messages = build_distill_messages(name=name, context=str(body.get("context") or "")[:8000], web_snippets=snippets)
        started = time.monotonic()
        reply = complete(route, messages, max_tokens=1600)
        return {
            "draft": parse_distill_response(reply, requested_name=name),
            "route": public_route(route),
            "latency_ms": int((time.monotonic() - started) * 1000),
            "disclaimer": PERSONA_DISCLAIMER,
            "sources": sources,
            "search_status": result["status"],
            "search_message": result["message"],
        }

    def share_metadata(self, room_id):
        with closing(self.server.connect()) as db:
            row = db.execute(
                "SELECT code, created_at, view_count FROM shares WHERE room_id = ?", (room_id,)
            ).fetchone()
        if row:
            code, created, count = row
            path = f"/share/{code}"
            return {"code": code, "relative_url": path, "share_url": path, "created_at": created, "view_count": count}
        return None

    def detail(self, room_id):
        result = self.server.engine.detail(room_id)
        result["active_share"] = self.share_metadata(room_id)
        return result

    def share(self, room_id, action):
        room = self.server.engine.detail(room_id)
        with closing(self.server.connect()) as db, db:
            if action == "share/revoke":
                db.execute("DELETE FROM shares WHERE room_id = ?", (room_id,))
                return {"revoked": True}
            db.execute(
                """INSERT OR IGNORE INTO shares (code, room_id, body, created_at)
                   SELECT ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now')
                   WHERE EXISTS (SELECT 1 FROM rooms WHERE id = ?)""",
                (secrets.token_urlsafe(24), room_id, render_share(room), room_id),
            )
        metadata = self.share_metadata(room_id)
        if metadata is None:
            raise EngineError("会议不存在。", 404)
        return {"share": metadata}

    def events(self, room_id):
        current = self.detail(room_id)
        self.close_connection = True
        self.send_response(200)
        self.send_header("Connection", "close")
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Accel-Buffering", "no")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy", CSP)
        self.end_headers()
        last = ""
        deadline = time.monotonic() + 25
        heartbeat = time.monotonic() + 8
        while time.monotonic() < deadline:
            encoded = json.dumps(current, ensure_ascii=False, separators=(",", ":"))
            if encoded != last:
                self.wfile.write(f"event: update\ndata: {encoded}\n\n".encode("utf-8"))
                last = encoded
            elif time.monotonic() >= heartbeat:
                self.wfile.write(b": heartbeat\n\n")
                heartbeat = time.monotonic() + 8
            self.wfile.flush()
            time.sleep(0.45)
            try:
                current = self.detail(room_id)
            except EngineError:
                return

    def static(self, path):
        share = SHARE_PATH.fullmatch(path)
        if share:
            with closing(self.server.connect()) as db, db:
                row = db.execute("SELECT body FROM shares WHERE code = ?", (share[1],)).fetchone()
                if row and self.command == "GET":
                    db.execute("UPDATE shares SET view_count = view_count + 1 WHERE code = ?", (share[1],))
            if row:
                return self.payload(200, row[0], "text/html; charset=utf-8", csp=SHARE_CSP)
            raise EngineError("分享链接不存在或已撤销。", 404)
        if path != "/" and not path.startswith("/assets/"):
            raise EngineError("页面不存在。", 404)
        target = (self.server.dist / (unquote(path).lstrip("/") or "index.html")).resolve()
        if not target.is_relative_to(self.server.dist) or not target.is_file():
            if path == "/":
                raise EngineError("缺少前端构建。请先运行 npm ci 和 npm run build。", 503)
            raise EngineError("资源不存在。", 404)
        known = {".js": "text/javascript", ".css": "text/css", ".html": "text/html"}
        content_type = known.get(target.suffix) or mimetypes.guess_type(target)[0] or "application/octet-stream"
        return self.payload(200, target.read_bytes(), content_type, cache=(
            "public, max-age=31536000, immutable" if path.startswith("/assets/") else "no-cache"
        ))


def main(argv=None):
    settings = load_settings()
    parser = argparse.ArgumentParser(description="AI 圆桌讨论室")
    parser.add_argument("--host", default=settings["host"])
    parser.add_argument("--port", type=int, default=settings["port"])
    args = parser.parse_args(argv)
    with RoundtableServer((args.host, args.port), settings) as server:
        host, port = server.server_address[:2]
        address = f"[{host}]" if ":" in host else host
        print(f"AI Roundtable · http://{address}:{port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
