# -*- coding: utf-8 -*-
import unittest
from unittest import mock

from kahani import post, web

FILM = {"id": "007-a", "cta": "देखें", "link": "taazabhav.com/pala-alert", "comment": "👉 https://taazabhav.com/7 सवाल", "caption": "c", "source": "s", "hashtags": ["a"]}


class WebTest(unittest.TestCase):
    def test_every_film_has_a_good_page_and_the_site_file_is_current(self):
        self.assertEqual(web.OUT.read_text(encoding="utf-8"), web.text(web.gather()), "run python3 -m kahani.web")

    def test_bad_pages_are_refused(self):
        w = {k: "x" for k in web.KEYS} | {"tool": "https://evil.com", "options": [{"t": "a", "ok": True, "say": "b"}]}
        self.assertEqual(len(web.problems(w)), 2)

    def test_link_falls_back_when_the_page_is_not_up(self):
        r = mock.Mock(status_code=200, url="https://taazabhav.com/kahani/7")
        self.assertEqual(post.with_live_link(FILM, lambda *a, **k: r)["link"], "taazabhav.com/7")
        r.url = "https://taazabhav.com/kahani"
        f = post.with_live_link(FILM, lambda *a, **k: r)
        self.assertEqual(f["link"], "taazabhav.com/pala-alert")
        self.assertIn("https://taazabhav.com/pala-alert", f["comment"])


if __name__ == "__main__":
    unittest.main()
