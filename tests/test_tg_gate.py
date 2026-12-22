import os
import unittest
from datetime import date
from unittest import mock

import notify
import site_watch
import tg_gate


class GateTest(unittest.TestCase):
    def test_paused_alert_not_sent(self):
        with mock.patch.object(tg_gate, "PAUSED", True), \
             mock.patch.dict(os.environ, {"TELEGRAM_BOT_TOKEN": "t", "TELEGRAM_CHAT_ID": "1"}), \
             mock.patch("notify.requests.post") as post:
            notify.send_telegram_alert("video failed")
            post.assert_not_called()

    def test_site_alert_goes_out_while_paused(self):
        with mock.patch.object(tg_gate, "PAUSED", True), \
             mock.patch.dict(os.environ, {"TELEGRAM_BOT_TOKEN": "t", "TELEGRAM_CHAT_ID": "1"}), \
             mock.patch("notify.requests.post") as post:
            post.return_value.status_code = 200
            notify.send_telegram_alert("site down", site=True)
            post.assert_called_once()

    def test_paused_tg_helper_skips_sends_not_reads(self):
        from posts import run
        with mock.patch.object(tg_gate, "PAUSED", True), \
             mock.patch.dict(os.environ, {"TELEGRAM_BOT_TOKEN": "t"}), \
             mock.patch("posts.run.requests.post") as post:
            r = run._tg("sendMessage", {"chat_id": "1", "text": "x"})
            self.assertEqual(r["result"]["message_id"], 0)
            post.assert_not_called()
            post.return_value.status_code = 200
            post.return_value.json.return_value = {"result": []}
            run._tg("getUpdates", {})
            post.assert_called_once()

    def test_broadcast_paused(self):
        import telegram_broadcast as tb
        with mock.patch.object(tg_gate, "PAUSED", True), \
             mock.patch.object(tb, "fetch_state") as fetch:
            self.assertEqual(tb.main(), 0)
            fetch.assert_not_called()


class SiteWatchTest(unittest.TestCase):
    def test_up_and_fresh(self):
        with mock.patch.object(site_watch, "get", return_value=None), \
             mock.patch.object(site_watch, "newest_price_date", return_value="2026-12-13"):
            self.assertEqual(site_watch.problems(True, date(2026, 12, 14)), [])

    def test_stale_prices(self):
        with mock.patch.object(site_watch, "get", return_value=None), \
             mock.patch.object(site_watch, "newest_price_date", return_value="2026-12-11"):
            self.assertIn("2026-12-11", site_watch.problems(True, date(2026, 12, 14))[0])

    def test_down(self):
        with mock.patch.object(site_watch, "get", return_value="HTTP 502"):
            self.assertIn("HTTP 502", site_watch.problems(False)[0])

    def test_down_sends_alert(self):
        with mock.patch.object(site_watch, "problems", return_value=["down"]), \
             mock.patch.object(site_watch, "send") as send:
            self.assertEqual(site_watch.main([]), 1)
            send.assert_called_once()

    def test_no_send_does_not_alert(self):
        with mock.patch.object(site_watch, "problems", return_value=["down"]), \
             mock.patch.object(site_watch, "send") as send:
            self.assertEqual(site_watch.main(["--no-send"]), 1)
            send.assert_not_called()

    def test_runner_network_unreachable_is_not_down(self):
        err = OSError("Failed to establish a new connection: [Errno 101] Network is unreachable")
        with mock.patch.object(site_watch.requests, "get", side_effect=err):
            self.assertIsNone(site_watch.get("/", tries=2, wait=0))

    def test_refused_is_down(self):
        with mock.patch.object(site_watch.requests, "get", side_effect=ConnectionError("Connection refused")):
            self.assertIn("refused", site_watch.get("/", tries=2, wait=0))


if __name__ == "__main__":
    unittest.main()
