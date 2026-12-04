import http.client
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import threading
import time
import unittest
from unittest.mock import patch

from roundtable.settings import LOOPBACK, load_settings
from server import RoundtableServer, render_share


class SettingsTest(unittest.TestCase):
    def test_environment_precedes_file_and_remote_requires_key(self):
        with TemporaryDirectory() as temp:
            root = Path(temp)
            (root / ".env").write_text("DEFAULT_MODEL=example\n", encoding="utf-8")
            self.assertEqual(load_settings(root, {})["routes"], [])
            config = load_settings(root, {"DEFAULT_MODEL": "new", "OPENAI_BASE_URL": "http://127.1:11434/v1"})
            self.assertEqual(config["routes"][0]["model"], "new")

    def test_config_default_and_models(self):
        with TemporaryDirectory() as temp:
            root = Path(temp)
            example = Path("config.example.json").read_text(encoding="utf-8")
            (root / "config.json").write_text(example, encoding="utf-8")
            config = load_settings(root, {"DEEPSEEK_API_KEY": "dev", "ROUNDTABLE_VISION_ROUTE": "hosted"})
            self.assertEqual([r["id"] for r in config["routes"]], ["local", "hosted"])
            self.assertEqual(config["seat_routes"]["socrates"], "hosted")
            self.assertEqual(config["vision"]["model"], "deepseek-flash")


class ServerTestBase(unittest.TestCase):
    environment = {}

    def setUp(self):
        self.temp = TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        root = Path(self.temp.name)
        dist = root / "dist"
        dist.mkdir()
        (dist / "index.html").write_text("<p>Roundtable</p>", encoding="utf-8")
        self.server = RoundtableServer((LOOPBACK, 0), load_settings(root, self.environment), dist=dist)
        self.thread = threading.Thread(target=self.server.serve_forever)
        self.thread.start()
        self.addCleanup(self.finish)

    def finish(self):
        self.server.shutdown()
        self.thread.join(timeout=5)
        self.server.server_close()

    def request(self, method, path, body=None, headers=None):
        conn = http.client.HTTPConnection(LOOPBACK, self.server.server_port, timeout=3)
        try:
            conn.request(method, path, body, headers or {})
            response = conn.getresponse()
            return response.status, dict(response.getheaders()), response.read()
        finally:
            conn.close()


class ServerTest(ServerTestBase):
    def test_no_key_and_browser_headers(self):
        status, headers, _ = self.request("GET", "/")
        self.assertEqual(status, 200)
        self.assertEqual(headers["Referrer-Policy"], "no-referrer")
        self.assertEqual(headers["X-Content-Type-Options"], "nosniff")
        self.assertIn("script-src 'self'", headers["Content-Security-Policy"])
        status, _, raw = self.request("GET", "/api/config")
        config = json.loads(raw)
        self.assertEqual(status, 200)
        self.assertFalse(config["ready"])
        self.assertEqual(len(config["presets"]), 17)
        self.assertEqual(len(config["squads"]), 4)
        self.assertNotIn("api_key", config)

    def test_host_and_origin_checks(self):
        self.assertEqual(self.request("GET", "/api/health", headers={"Host": "example.net"})[0], 403)
        self.assertEqual(self.request(
            "POST", "/api/sessions", "{}", {"Origin": "https://example.net", "Content-Type": "application/json"}
        )[0], 403)

    def test_escaped_read_only_snapshot(self):
        room = {
            "topic": '<script>alert("title")</script>',
            "messages": [{"status": "succeeded", "speaker_name": '<b>A</b>', "content": '<img src=x>'}],
            "summary": {"status": "succeeded", "verdict": "小范围试行", "divergences": ["继续观望"]},
        }
        page = render_share(room)
        self.assertIn("&lt;script&gt;", page)
        self.assertIn("继续观望", page)
        self.assertNotIn("<script>", page)
        self.assertNotIn("<img ", page)


class ShareIntegrationTest(ServerTestBase):
    environment = {"DEFAULT_MODEL": "example", "OPENAI_BASE_URL": "http://127.1:11434/v1"}

    @patch("roundtable.engine.complete", return_value="先验证风险。")
    def test_events_share_reload_and_revoke(self, _complete):
        headers = {"Content-Type": "application/json"}
        body = json.dumps({
            "topic": "可逆试验怎么做？",
            "max_rounds": 1,
            "participants": [
                {"preset_id": "socrates"}, {"preset_id": "senior-pm"},
            ],
        })
        status, _, response = self.request("POST", "/api/sessions", body, headers)
        self.assertEqual(status, 201)
        room = "/api/sessions/" + json.loads(response)["id"]
        conn = http.client.HTTPConnection(LOOPBACK, self.server.server_port, timeout=3)
        try:
            conn.request("GET", room + "/events")
            response = conn.getresponse()
            self.assertEqual(response.status, 200)
            self.assertEqual(response.readline(), b"event: update\n")
            conn.close()
            response.close()
        finally:
            conn.close()
        for _ in range(80):
            current = json.loads(self.request("GET", room)[2])
            if current["status"] == "completed":
                break
            time.sleep(0.025)
        self.assertEqual(current["status"], "completed")
        status, _, raw = self.request("POST", room + "/share", "{}", headers)
        self.assertEqual(status, 200)
        link = json.loads(raw)["share"]["relative_url"]
        status, page_headers, page = self.request("GET", link)
        self.assertEqual(status, 200)
        self.assertNotIn("script-src", page_headers["Content-Security-Policy"])
        self.assertIn("先验证风险。", page.decode())
        saved = json.loads(self.request("GET", room)[2])["active_share"]
        self.assertEqual(saved["relative_url"], link)
        self.assertEqual(saved["view_count"], 1)
        self.assertEqual(self.request("POST", room + "/share/revoke", "{}", headers)[0], 200)
        self.assertEqual(self.request("GET", link)[0], 404)


if __name__ == "__main__":
    unittest.main()
