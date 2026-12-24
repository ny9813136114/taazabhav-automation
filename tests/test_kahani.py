# -*- coding: utf-8 -*-
import json
import os
import re
import tempfile
import unittest
from datetime import date, datetime
from pathlib import Path
from unittest import mock

import content_pause
from kahani import post
from kahani import queue as Q

NOW = datetime(2026, 12, 25, 12, 30, tzinfo=Q.IST)
FILM = {"id": "001-a", "title": "t", "caption": "c", "cta": "d", "link": "taazabhav.com/x", "source": "s", "tags": ["a"], "hashtags": ["a b"], "comment": "k"}


class QueueTest(unittest.TestCase):
    def test_order_no_repeat_and_dated_films(self):
        fs = [{"id": "001"}, {"id": "002", "on": "2027-01-14"}, {"id": "003"}]
        self.assertEqual(Q.pick(fs, [], date(2026, 12, 25))["id"], "001")
        self.assertEqual(Q.pick(fs, [{"id": "001"}], date(2026, 12, 26))["id"], "003")
        self.assertEqual(Q.pick(fs, [], date(2027, 1, 14))["id"], "002")
        done = [{"id": "001"}, {"id": "003"}]
        self.assertIsNone(Q.pick(fs, done, date(2027, 1, 13)))
        self.assertIsNone(Q.pick(fs, done, date(2027, 1, 15)))


class PublishTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.old = os.getcwd()
        os.chdir(self.dir.name)

    def tearDown(self):
        os.chdir(self.old)
        self.dir.cleanup()

    def go(self, yt, meta, push=None):
        self.pushed = []
        return post.publish("v.mp4", FILM, [], NOW, youtube=yt, meta=meta, push=push or (lambda m: self.pushed.append((m, len(Q.load())))))

    def test_marked_as_used_before_the_first_upload(self):
        def yt(p, f):
            self.assertEqual([r["id"] for r in Q.load()], ["001-a"])
            self.assertEqual(len(self.pushed), 1)
            return "vid"
        row = self.go(yt, lambda p, f: {"facebook": 1, "instagram": 2, "errors": []})
        self.assertEqual((row["youtube"], row["facebook"], row["errors"]), ("vid", 1, []))

    def test_youtube_down_still_posts_on_meta(self):
        def bad(p, f):
            raise OSError("login")
        row = self.go(bad, lambda p, f: {"facebook": 1, "instagram": None, "errors": ["Instagram: x"]})
        self.assertEqual((row["youtube"], len(row["errors"]), len(Q.load())), (None, 2, 1))

    def test_refused_everywhere_goes_back_in_the_queue(self):
        def bad(p, f):
            raise OSError("down")
        with self.assertRaises(RuntimeError):
            self.go(bad, bad)
        self.assertEqual(Q.load(), [])

    def test_nothing_goes_out_when_the_list_cannot_be_saved(self):
        yt = mock.Mock()
        with self.assertRaises(RuntimeError):
            self.go(yt, yt, push=mock.Mock(side_effect=RuntimeError("push")))
        yt.assert_not_called()


class FilmsTest(unittest.TestCase):
    """Owner's rule: story, genre, design, animation (and font, music) differ in every film."""
    films = Q.films()

    def test_every_film_is_complete(self):
        self.assertTrue(self.films)
        for f in self.films:
            with self.subTest(f["id"]):
                for k in ("title", "seconds", "fps", "font", "story", "genre", "design", "animation", "music", "caption", "cta", "link", "comment", "source", "facts", "tags", "hashtags"):
                    self.assertIn(k, f)
                self.assertRegex(f["id"], r"^\d{3}-[a-z0-9-]+$")
                self.assertLessEqual(len(f["title"]), 92)
                self.assertRegex(f["link"], r"^taazabhav\.com/[a-z0-9/-]+$")
                self.assertTrue(12 <= f["seconds"] <= 59)
                self.assertLessEqual(len(post.description(f)), 2000)
                for name in ("scene.js", "stage.html", "audio.m4a"):
                    self.assertTrue((Path(f["dir"]) / name).stat().st_size > 100, name)
                for fact in f["facts"]:
                    self.assertTrue(fact["fact"] and fact["source"])

    def test_nothing_is_used_twice(self):
        for k in ("title", "story", "genre", "design", "animation", "music"):
            seen = [f[k] for f in self.films]
            self.assertEqual(len(seen), len(set(seen)), f"two films share the same {k}")
        # A font may come back only after 25 other films.
        fonts = [sorted(re.sub(r"-(latin|devanagari).*", "", p.name) for p in Path(f["dir"]).glob("*.woff2"))[0] for f in self.films]
        for i, name in enumerate(fonts):
            self.assertNotIn(name, fonts[max(0, i - 25):i])

    def test_numbers_are_unique(self):
        n = [f["id"][:3] for f in self.films]
        self.assertEqual(len(n), len(set(n)))

    def test_blueprint_never_repeats_an_idea(self):
        plan = json.loads(Path("kahani/blueprint.json").read_text(encoding="utf-8"))["films"]
        for k in ("n", "name", "story", "genre", "design", "animation", "font", "music"):
            seen = [p[k] for p in plan]
            self.assertEqual(len(seen), len(set(seen)), f"blueprint repeats {k}: {[x for x in seen if seen.count(x) > 1]}")


class PauseTest(unittest.TestCase):
    def test_old_series_stop_and_kahani_runs(self):
        for s in ("V", "Y", "D", "M", "B", "P", "H", "YA", "YP", "weekly17", "shaam"):
            self.assertEqual(content_pause.paused(s), content_pause.OLD_CONTENT_PAUSED)
        self.assertFalse(content_pause.paused("K"))

    def test_gate_output(self):
        from engine import slot_gate
        with tempfile.TemporaryDirectory() as d, mock.patch.object(content_pause, "OLD_CONTENT_PAUSED", True), \
                mock.patch.object(slot_gate, "decide", return_value=(True, "2026-12-25", "")):
            for series, want in (("V", "false"), ("K", "true")):
                out = Path(d) / series
                with mock.patch.dict(os.environ, {"GITHUB_OUTPUT": str(out)}):
                    slot_gate.main(["check", series])
                self.assertIn(f"run={want}", out.read_text())


if __name__ == "__main__":
    unittest.main()
