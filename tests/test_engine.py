import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
import threading
import time
import unittest

from roundtable.engine import Engine
from roundtable.settings import LOOPBACK


class EngineTests(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.path = Path(directory.name)
        self.prompts = []
        prompts = self.prompts
        self.fail_first = False
        self.hold_stream = False
        self.release_stream = threading.Event()
        self.addCleanup(self.release_stream.set)
        engine_test = self

        class Provider(BaseHTTPRequestHandler):
            def log_message(self, *_args):
                pass

            def do_POST(self):
                request = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                prompts.append(request)
                moderator = "JSON 对象" in request["messages"][0]["content"]
                broken = engine_test.fail_first and request["model"] == "test-b"
                if broken:
                    engine_test.fail_first = False
                held = engine_test.hold_stream and request["model"] == "test-b"
                if held:
                    engine_test.hold_stream = False
                output = "已收到但没说完。" if broken else (
                    '{"verdict":"先做验证","divergences":[],"consensuses":["验证"],"questions":[]}'
                    if moderator else "先验证一个假设。下一步收集证据。"
                )
                packet = json.dumps({"choices": [{"delta": {"content": output}}]}).encode()
                body = b"data: " + packet + b"\n\n"
                ending = b""
                if not broken:
                    ending = b"data: [DONE]\n\n"
                self.send_response(200)
                self.send_header("Content-Type", "text/event-stream")
                self.send_header("Content-Length", str(len(body) + len(ending)))
                self.end_headers()
                self.wfile.write(body)
                if held:
                    self.wfile.flush()
                    engine_test.release_stream.wait(5)
                try:
                    self.wfile.write(ending)
                except (BrokenPipeError, ConnectionResetError):
                    pass

        server = ThreadingHTTPServer((LOOPBACK, 0), Provider)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        self.settings = {"routes": [
            {"id": "default", "label": "Primary", "model": "test-a",
             "base_url": f"http://{LOOPBACK}:{server.server_port}/v1", "api_key": ""},
            {"id": "second", "label": "Second", "model": "test-b",
             "base_url": f"http://{LOOPBACK}:{server.server_port}/v1", "api_key": ""},
        ]}
        self.engine = Engine(self.path, self.settings)
        self.addCleanup(self.engine.shutdown)

    def room(self, **overrides):
        return self.engine.create({
            "topic": "怎样提高小组会议效率？",
            "participants": [
                {"name": "甲", "lens": "技术", "prompt": "检查运行成本"},
                {"name": "乙", "lens": "产品", "prompt": "检查实际需求", "route_id": "second"}
            ],
            "max_rounds": 1,
            **overrides,
        })

    def wait_for(self, room_id, status, timeout=6):
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            room = self.engine.detail(room_id)
            if room["status"] == status:
                return room
            time.sleep(0.02)
        self.fail(f"did not reach {status}: {room['status']}")

    def test_two_model_streams_and_neutral_first_round(self):
        room = self.room()
        result = self.wait_for(room["id"], "completed")
        self.assertEqual(result["opening"]["status"], "succeeded")
        self.assertEqual([m["model"] for m in result["messages"]], ["test-a", "test-b"])
        self.assertNotIn(result["messages"][0]["content"], str(self.prompts[2]["messages"]))
        self.assertEqual(result["summary"]["verdict"], "先做验证")
        self.assertEqual(self.engine.list_sessions()[0]["message_count"], 2)

    def test_retries_only_failed_seat_and_preserves_partial_answer(self):
        self.fail_first = True
        room = self.room(opening_enabled=False)
        first = self.wait_for(room["id"], "completed")
        partial = first["messages"][1]
        self.assertEqual(partial["status"], "failed")
        self.assertEqual(partial["content"], "已收到但没说完。")
        self.engine.action(room["id"], f"messages/{partial['id']}/retry", {})
        recovered = self.wait_for(room["id"], "completed")
        self.assertEqual(recovered["messages"][0], first["messages"][0])
        self.assertEqual(recovered["messages"][1]["id"], partial["id"])
        self.assertEqual(recovered["messages"][1]["status"], "succeeded")

    def test_partial_stream_survives_restart_and_resumes_at_same_seat(self):
        self.hold_stream = True
        room_id = self.room(opening_enabled=False)["id"]
        messages = self.wait_for_second_seat_text(room_id)
        self.assertEqual(messages[1]["status"], "streaming")
        self.engine.shutdown()
        self.release_stream.set()
        self.engine = Engine(self.path, self.settings)
        self.addCleanup(self.engine.shutdown)
        recovered = self.engine.detail(room_id)
        self.assertEqual(recovered["status"], "interrupted")
        self.assertEqual(recovered["messages"][1]["content"], messages[1]["content"])
        self.engine.action(room_id, "resume", {})
        result = self.wait_for(room_id, "completed")
        self.assertEqual(result["messages"][0], messages[0])
        self.assertEqual(result["messages"][1]["id"], messages[1]["id"])

    def wait_for_second_seat_text(self, room_id):
        deadline = time.monotonic() + 6
        while time.monotonic() < deadline:
            messages = self.engine.detail(room_id)["messages"]
            if len(messages) > 1 and messages[1]["content"]:
                return messages
            time.sleep(0.02)
        self.fail("second seat did not stream any answer")

    def test_human_can_reply_and_request_a_targeted_followup(self):
        room = self.room(opening_enabled=False, participation_mode="roundtable")
        waiting = self.wait_for(room["id"], "waiting_user")
        self.assertEqual(waiting["current_speaker_id"], "user")
        self.engine.action(room["id"], "user-turn", {"action": "speak", "content": "要兼顾远程参与者",
                                                    "reply_to_speaker_name": "甲"})
        result = self.wait_for(room["id"], "completed")
        self.assertEqual(result["messages"][2]["reply_to_speaker_name"], "甲")
        self.engine.action(room["id"], "followup", {"question": "怎样量化？", "reply_to_speaker_name": "乙"})
        followup = self.wait_for(room["id"], "completed")
        self.assertEqual(followup["followup_count"], 1)
        self.assertEqual([m["speaker_name"] for m in followup["messages"][-2:]], ["我", "乙"])

    def test_room_pauses_without_blocking_other_rooms(self):
        self.hold_stream = True
        first = self.room(opening_enabled=False, client_request_id="same-click")
        self.assertEqual(self.room(client_request_id="same-click")["id"], first["id"])
        initial_messages = self.wait_for_second_seat_text(first["id"])
        second = self.room(opening_enabled=False, web_search=True)
        result = self.wait_for(second["id"], "completed")
        self.assertEqual(result["web_search"]["status"], "unavailable")
        self.assertEqual(result["web_search"]["sources"], [])
        self.engine.action(first["id"], "pause", {})
        paused = self.wait_for(first["id"], "paused", timeout=2)
        self.release_stream.set()
        self.assertEqual([m["id"] for m in paused["messages"]], [m["id"] for m in initial_messages])
        self.engine.action(first["id"], "resume", {})
        completed = self.wait_for(first["id"], "completed")
        self.assertEqual(len(completed["messages"]), 2)


if __name__ == "__main__":
    unittest.main()
