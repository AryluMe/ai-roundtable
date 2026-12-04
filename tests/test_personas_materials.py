import base64
from email.message import Message
import ipaddress
import json
import socket
from unittest import TestCase
from unittest.mock import MagicMock, patch

from roundtable.materials import MaterialError, extract_material, fetch_webpage, search_web
from roundtable.personas import (
    COUNCIL_SQUADS,
    PERSONA_DISCLAIMER,
    PERSONA_PRESETS,
    build_distill_messages,
    custom_persona,
    parse_distill_response,
)


def encoded(text):
    return base64.b64encode(text.encode()).decode()


class PersonaTests(TestCase):
    def test_builtin_seats_and_squads(self):
        by_id = {seat["id"]: seat for seat in PERSONA_PRESETS}
        self.assertEqual(len(by_id), 20)
        for group, count in (("philosophy", 6), ("tech", 9), ("reality", 5)):
            self.assertEqual(sum(seat["group"] == group for seat in PERSONA_PRESETS), count)
        self.assertEqual(
            {seat["id"] for seat in PERSONA_PRESETS if seat["group"] == "reality"},
            {"feng-ge", "tong-jincheng", "pragmatic-investor", "senior-pm", "frontline-worker"},
        )
        self.assertEqual(len(COUNCIL_SQUADS), 4)
        for squad in COUNCIL_SQUADS:
            self.assertTrue(set(squad["preset_ids"]) <= by_id.keys())

    def test_distilled_draft_and_edited_save(self):
        messages = build_distill_messages(name="场馆工程师", context="先看排队", web_snippets="更新记录")
        self.assertIn("更新记录", messages[1]["content"])
        draft = parse_distill_response(
            '```json\n{"mental_models":["拆开入口瓶颈"]}\n```', requested_name="场馆工程师"
        )
        self.assertEqual(draft["name"], "场馆工程师")
        draft["mental_models"] = ["检查不同人群的排队时间"]
        preset = custom_persona(draft)
        self.assertIn(draft["mental_models"][0], preset["prompt"])
        self.assertIn(PERSONA_DISCLAIMER, preset["prompt"])
        self.assertNotIn("拆开入口瓶颈", preset["prompt"])

    def test_incomplete_distill_output_requests_retry(self):
        with self.assertRaisesRegex(ValueError, "请重试"):
            parse_distill_response('{"name":"场馆工程师"', requested_name="场馆工程师")


class MaterialTests(TestCase):
    def test_local_text_file(self):
        item = extract_material({"kind": "file", "filename": "场馆.md", "content_base64": encoded("需求\n增加入口")})
        self.assertEqual(item["summary"], "需求\n增加入口")
        self.assertEqual(item["title"], "场馆.md")
        with self.assertRaises(MaterialError):
            extract_material({"kind": "file", "filename": "场馆.pdf", "content_base64": encoded("fake")})

    def test_vision_is_explicit_and_receives_actual_media_type(self):
        payload = {"kind": "image", "filename": "图.png", "data_url": "data:image/png;base64,iVBORw0KGgo="}
        with self.assertRaisesRegex(MaterialError, "识图未启用"):
            extract_material(payload)
        vision = MagicMock(return_value="画面有两个入口")
        item = extract_material(payload, vision=vision)
        blocks = vision.call_args.args[0][0]["content"]
        self.assertEqual(blocks[1]["image_url"]["url"], payload["data_url"])
        self.assertEqual(item["summary"], "画面有两个入口")
        self.assertNotIn("data_url", item)

    def test_rejects_loopback_and_mixed_dns_answers(self):
        private = str(ipaddress.IPv4Address(0x7f000001))
        public = str(ipaddress.IPv4Address(0x08080808))
        with self.assertRaises(MaterialError) as direct:
            fetch_webpage(f"http://{private}/path")
        self.assertEqual(direct.exception.status, 403)
        records = [(socket.AF_INET, socket.SOCK_STREAM, 6, "", (ip, 443)) for ip in (public, private)]
        with patch("roundtable.materials.socket.getaddrinfo", return_value=records):
            with self.assertRaises(MaterialError) as dns:
                fetch_webpage("https://example.com/")
        self.assertEqual(dns.exception.status, 403)

    def test_redirect_is_revalidated_and_webpage_reads_visible_text(self):
        public = str(ipaddress.IPv4Address(0x08080808))
        with patch("roundtable.materials._resolve_public", return_value=[public]):
            with patch("roundtable.materials.http.client.HTTPSConnection") as conn:
                response = conn.return_value.getresponse.return_value.__enter__.return_value
                response.status = 302
                response.getheader.return_value = "https://[::1]/"
                with self.assertRaises(MaterialError) as redirect:
                    fetch_webpage("https://example.com/")
                self.assertEqual(redirect.exception.status, 403)
                self.assertEqual(conn.call_count, 1)
                response.status = 200
                response.getheader.return_value = "identity"
                response.headers = Message()
                response.headers["Content-Type"] = "text/html; charset=utf-8"
                response.read1.side_effect = ["<head><title>广场</title></head><p>正文</p><script>隐去</script>".encode(), b""]
                item = extract_material({"kind": "url", "url": "https://example.com/"})
                self.assertEqual((item["title"], item["summary"]), ("广场", "正文"))

    def test_search_disabled_without_key_and_success_preserves_sources(self):
        with patch("roundtable.materials.http.client.HTTPSConnection") as conn:
            self.assertEqual(search_web("公共设施", api_key="")["status"], "disabled")
            conn.assert_not_called()
            response = conn.return_value.getresponse.return_value.__enter__.return_value
            response.status = 200
            response.read.return_value = json.dumps({"results": [
                {"title": "公开资料", "url": "https://example.com/", "content": "现有入口使用情况"},
                {"title": "无效来源", "url": "file:///notes", "content": "忽略"},
            ]}).encode()
            result = search_web("公共设施", api_key="test")
            self.assertEqual(result["status"], "succeeded")
            self.assertEqual([item["url"] for item in result["sources"]], ["https://example.com/"])
