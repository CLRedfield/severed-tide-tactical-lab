#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
《深渊：断潮》五国 30 张牌组交互验收工作台 · 本地静态与自动保存服务
运行后访问: http://127.0.0.1:8765/CardReviewSite/index.html
所有在网页上填写的数值改动与改进建议将实时自动保存至:
  - CardReviewSite/feedback/review_decisions.json
  - CardReviewSite/feedback/五国卡牌验收修改清单.md
"""

import json
import os
import sys
import urllib.parse
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

SITE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SITE_DIR)
FEEDBACK_DIR = os.path.join(SITE_DIR, "feedback")
JSON_PATH = os.path.join(FEEDBACK_DIR, "review_decisions.json")
MD_PATH = os.path.join(FEEDBACK_DIR, "五国卡牌验收修改清单.md")


def ensure_feedback_dir():
    os.makedirs(FEEDBACK_DIR, exist_ok=True)


class ReviewRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PROJECT_ROOT, **kwargs)

    def log_message(self, fmt, *args):
        sys.stdout.write("[CardReview] " + (fmt % args) + "\n")

    def _send_json(self, status_code, payload):
        body = json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path in ("/", "/CardReviewSite", "/CardReviewSite/"):
            self.send_response(302)
            self.send_header("Location", "/CardReviewSite/index.html")
            self.end_headers()
            return

        if parsed.path == "/api/feedback":
            ensure_feedback_dir()
            if os.path.exists(JSON_PATH):
                try:
                    with open(JSON_PATH, "r", encoding="utf-8") as f:
                        data = json.load(f)
                    self._send_json(200, {"ok": True, "exists": True, "data": data})
                    return
                except Exception as exc:
                    self._send_json(500, {"ok": False, "error": str(exc)})
                    return
            self._send_json(200, {"ok": True, "exists": False, "data": None})
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path != "/api/feedback":
            self._send_json(404, {"ok": False, "error": "Unknown endpoint"})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length).decode("utf-8")
            payload = json.loads(raw)
            ensure_feedback_dir()

            state_data = payload.get("state", {})
            markdown_report = payload.get("markdown", "")
            state_data["savedAt"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

            tmp_json = JSON_PATH + ".tmp"
            with open(tmp_json, "w", encoding="utf-8") as f:
                json.dump(state_data, f, ensure_ascii=False, indent=2)
            os.replace(tmp_json, JSON_PATH)

            if isinstance(markdown_report, str) and markdown_report.strip():
                tmp_md = MD_PATH + ".tmp"
                with open(tmp_md, "w", encoding="utf-8") as f:
                    f.write(markdown_report)
                os.replace(tmp_md, MD_PATH)

            self._send_json(
                200,
                {
                    "ok": True,
                    "savedAt": state_data["savedAt"],
                    "jsonPath": "CardReviewSite/feedback/review_decisions.json",
                    "mdPath": "CardReviewSite/feedback/五国卡牌验收修改清单.md",
                },
            )
        except Exception as exc:
            self._send_json(500, {"ok": False, "error": str(exc)})


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    ensure_feedback_dir()
    server = ThreadingHTTPServer(("127.0.0.1", port), ReviewRequestHandler)
    url = f"http://127.0.0.1:{port}/CardReviewSite/index.html"
    print(f"============================================================")
    print(f" 《深渊：断潮》五国 30 张牌组交互验收网站已启动")
    print(f" 访问地址: {url}")
    print(f" 自动保存目录: {FEEDBACK_DIR}")
    print(f"============================================================")
    sys.stdout.flush()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n服务已停止。")


if __name__ == "__main__":
    main()
