# -*- coding: utf-8 -*-
"""Film 046, the crop race: prepare.py must refuse bad prices. No network."""
import copy
import json
import re
import tempfile
import unittest
from datetime import date
from pathlib import Path

from kahani import post

FILM = Path(__file__).resolve().parents[1] / "kahani/films/046-aaj-ki-daud"
NS = {"__file__": str(FILM / "prepare.py"), "__name__": "prepare"}
exec(compile((FILM / "prepare.py").read_text(encoding="utf-8"), NS["__file__"], "exec"), NS)
DAY = date(2026, 12, 24)
MSP = {slug: msp for slug, _, msp in NS["CROPS"]}
PRICES = {"dhan-paddy": 2490, "soybean": 7200, "maize": 2618, "cotton": 9300, "groundnut": 7203, "bajra": 2617, "moong": 7900}


def feed(prices=PRICES, when="2026-12-23", markets=100, **before):
    def rep(day, slug, p):
        return {"date": day, "kind": "crop", "slug": f"{slug}-bhav-aaj", "data": {"date": day, "kind": "crop", "slug": slug, "typical": p, "msp": MSP[slug], "markets": markets}}
    out = [rep(when, s, p) for s, p in prices.items()] + [rep("2026-12-22", s.replace("_", "-"), p) for s, p in before.items()]
    return {"reports": out + [{"date": when, "kind": "state", "slug": "x", "data": {"markets": 5}}]}


class RaceTest(unittest.TestCase):
    def go(self, f, day=DAY):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "today.js"
            p.write_text("old")
            try:
                new = NS["prepare"](day, feed=f, path=p)
            except Exception:
                self.assertFalse(p.exists(), "yesterday's result must not stay")
                raise
            return new, json.loads(re.fullmatch(r"RACE = (.*);\n", p.read_text(encoding="utf-8"), re.S).group(1))

    def test_good_day(self):
        new, data = self.go(feed())
        self.assertEqual((data["day"], data["sample"], len(data["runners"])), ("23 दिसंबर 2026", False, 6))
        self.assertEqual([r["slug"] for r in sorted(data["runners"], key=lambda r: r["rank"])], ["soybean", "cotton", "maize", "dhan-paddy", "groundnut", "bajra"])
        self.assertIn("6 में से 4 पार", new["title"])
        self.assertIn("23 दिसंबर", new["title"])
        self.assertIn("1. सोयाबीन: ₹7,200 (MSP से ₹1,492 ऊपर)", new["caption"])
        self.assertIn("6. बाजरा: ₹2,617 (MSP से ₹283 नीचे)", new["caption"])
        film = {**json.loads((FILM / "film.json").read_text(encoding="utf-8")), "id": FILM.name, "dir": str(FILM), **new}
        self.assertLessEqual(len(film["title"]), 92)
        self.assertLessEqual(len(post.description(film)), 2000)

    def test_all_over_all_under_ties_and_exactly_msp(self):
        new, _ = self.go(feed({s: m * 1.1 for s, m in MSP.items()}))
        self.assertIn("सब पार!", new["title"])
        new, data = self.go(feed({**{s: round(m * .8) for s, m in MSP.items()}}))
        self.assertIn("कोई पार नहीं!", new["title"])
        self.assertEqual({r["rank"] for r in data["runners"]}, {1})
        new, data = self.go(feed({**PRICES, "maize": 2410}))
        self.assertIn("मक्का: ₹2,410 (ठीक MSP पर)", new["caption"])
        self.assertIn("4 पार", new["title"])

    def test_a_thin_crop_is_replaced_and_five_are_enough(self):
        f = feed()
        f["reports"][3]["data"]["markets"] = 4  # cotton
        _, data = self.go(f)
        self.assertEqual([r["slug"] for r in data["runners"]], ["dhan-paddy", "soybean", "maize", "groundnut", "bajra", "moong"])
        del f["reports"][0]
        self.assertEqual(len(self.go(f)[1]["runners"]), 5)

    def test_a_thin_newest_day_falls_back_to_the_day_before(self):
        f = feed(when="2026-12-22")
        f["reports"] += feed({"soybean": 7200}, when="2026-12-23")["reports"]
        self.assertEqual(self.go(f)[1]["date"], "2026-12-22")

    def test_old(self):
        self.go(feed(), date(2026, 12, 26))
        with self.assertRaisesRegex(ValueError, "4 days old"):
            self.go(feed(), date(2026, 12, 27))

    def test_missing_or_odd(self):
        no_price = feed()
        no_price["reports"][1]["data"]["typical"] = None
        new_msp = copy.deepcopy(feed())
        new_msp["reports"][0]["data"]["msp"] = 2500
        for why, f in {"no crop reports": {}, "no crop reports in": {"reports": []}, "no price": no_price, "MSP is 2500": new_msp,
                       "only 0 crops": feed(markets=10), "only 3 crops": feed(dict(list(PRICES.items())[:3])),
                       "off MSP": feed({**PRICES, "maize": 26180}), "not believable": feed({**PRICES, "bajra": 1500}),
                       "in one report": feed(soybean=5000)}.items():
            with self.subTest(why), self.assertRaisesRegex(ValueError, why):
                self.go(f)

    def test_sample_is_marked_and_the_day_file_is_not_in_git(self):
        s = (FILM / "data.js").read_text(encoding="utf-8")
        data = json.loads(re.search(r"var RACE = (.*);\n", s, re.S).group(1))
        self.assertIs(data["sample"], True)
        self.assertIn("today.js", (FILM / ".gitignore").read_text())
        stage = (FILM / "stage.html").read_text()
        self.assertLess(stage.index("data.js"), stage.index("today.js"))


if __name__ == "__main__":
    unittest.main()
