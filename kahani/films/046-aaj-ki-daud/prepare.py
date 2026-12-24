# -*- coding: utf-8 -*-
"""Today's race: real mandi prices, written to today.js just before rendering.

Runners are kharif crops. Each one's result is its all-India typical mandi
price (median of the mandis, from taazabhav.com's crop reports, the same
number as on the site) as a percentage of its MSP. That compares crops of
very different prices fairly, needs no guess about last week, and the finish
line means something: MSP.

kahani/post.py calls prepare(day). It raises when the prices are old, thin or
odd; the next film then goes out and this one waits for a better day.

today.js is not in git on purpose: post.py runs "git pull --rebase", which
refuses to work when a tracked file has changed. data.js is the sample the
film falls back to (marked "नमूना" on screen)."""
import json
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent

# Kharif Marketing Season 2026-27, rupees a quintal: paddy common, cotton medium staple.
# https://www.pib.gov.in/PressReleasePage.aspx?PRID=2260617 (13 May 2026)
# In order of choice: the first MAX_RUNNERS with enough mandis run.
CROPS = [("dhan-paddy", "धान", 2441), ("soybean", "सोयाबीन", 5708), ("maize", "मक्का", 2410), ("cotton", "कपास", 8267),
         ("groundnut", "मूंगफली", 7517), ("bajra", "बाजरा", 2900), ("moong", "मूंग", 8780)]
MAX_RUNNERS, MIN_RUNNERS = 6, 5
MIN_MARKETS = 25      # fewer mandis than this is not "India's typical price"
MAX_AGE = 3           # days
MAX_OFF = 40          # % away from MSP: looks like a data fault, not a price
MAX_JUMP = 15         # % against the report of the day before: the same
MONTHS = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"]


def rs(n):
    s, out = str(int(n)), ""
    if len(s) > 3:
        s, out = s[:-3], "," + s[-3:]
        while len(s) > 2:
            s, out = s[:-2], "," + s[-2:] + out
    return "₹" + s + out


def race(feed, day):
    """-> what the scene draws. Raises ValueError when the data is not good enough."""
    by_day = {}
    for r in feed.get("reports") or []:
        d = r.get("data") or {}
        if r.get("kind") == "crop" and d.get("slug") and d.get("date"):
            by_day.setdefault(d["date"], {})[d["slug"]] = d
    if not by_day:
        raise ValueError("no crop reports in the feed")
    seen = "no usable day"
    for when in sorted(by_day, reverse=True):
        age = (day - date.fromisoformat(when)).days
        if age < 0:
            continue
        if age > MAX_AGE:
            raise ValueError(f"prices are {age} days old ({when}); {seen}")
        rows = []
        for slug, name, msp in CROPS:
            d = by_day[when].get(slug)
            if not d or len(rows) == MAX_RUNNERS:
                continue
            price, markets = d.get("typical"), d.get("markets")
            if not isinstance(price, (int, float)) or isinstance(price, bool) or not price > 0 or not isinstance(markets, int):
                raise ValueError(f"{slug}: no price or mandi count")
            if markets < MIN_MARKETS:
                continue
            if d.get("msp") != msp:
                raise ValueError(f"{slug}: the site's MSP is {d.get('msp')}, ours is {msp}; one of them is out of date")
            price = round(price)
            pct = round((price - msp) / msp * 100, 1) + 0.0
            if abs(pct) > MAX_OFF:
                raise ValueError(f"{slug}: {price} is {pct}% off MSP, not believable")
            before = [by_day[w][slug]["typical"] for w in sorted(by_day) if w < when and by_day[w].get(slug, {}).get("typical")]
            if before and abs(price - before[-1]) / before[-1] * 100 > MAX_JUMP:
                raise ValueError(f"{slug}: {before[-1]} to {price} in one report, not believable")
            rows.append({"slug": slug, "name": name, "price": price, "msp": msp, "pct": pct, "markets": markets})
        if len(rows) >= MIN_RUNNERS:
            break
        seen = f"{when} has only {len(rows)} crops from {MIN_MARKETS}+ mandis"
    else:
        raise ValueError(seen)
    if len({r["price"] for r in rows}) == 1:
        raise ValueError("every crop has the same price")
    for r in rows:  # equal on screen = equal rank
        r["rank"] = 1 + sum(x["pct"] > r["pct"] for x in rows)
    d = date.fromisoformat(when)
    return {"sample": False, "date": when, "day": f"{d.day} {MONTHS[d.month - 1]} {d.year}", "runners": rows}


def words(data):
    """-> the film.json keys that change with the prices."""
    rows = sorted(data["runners"], key=lambda r: r["rank"])
    over = sum(r["pct"] >= 0 for r in rows)
    n = len(rows)
    short = data["day"].rsplit(" ", 1)[0]
    result = "सब पार!" if over == n else "कोई पार नहीं!" if over == 0 else f"{n} में से {over} पार"
    def line(r):
        gap = r["price"] - r["msp"]
        side = f"MSP से {rs(gap)} ऊपर" if gap > 0 else f"MSP से {rs(-gap)} नीचे" if gap < 0 else "ठीक MSP पर"
        return f"{r['rank']}. {r['name']}: {rs(r['price'])} ({side})"
    return {
        "title": f"फ़सलों की घुड़दौड़, {short} के भाव! MSP की लाइन: {result}",
        "caption": f"MSP की लाइन तक दौड़ीं {n} फ़सलें। नतीजा असली मंडी भाव से ({data['day']}, ₹/क्विंटल, देश की मंडियों का आम भाव):\n\n"
                   + "\n".join(line(r) for r in rows)
                   + "\n\nक्रम: भाव MSP से कितने % ऊपर या नीचे है। आपकी मंडी और माल की क्वालिटी में भाव अलग हो सकता है, बेचने से पहले पक्का कर लें।\n\nआपकी मंडी में किस फ़सल ने लाइन पार की? कमेंट में भाव लिखें।"}


def save(data, path=HERE / "today.js"):
    Path(path).write_text("RACE = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")


def prepare(day, feed=None, path=HERE / "today.js"):
    Path(path).unlink(missing_ok=True)  # never yesterday's result under today's name
    if feed is None:
        from engine.feed import load_feed
        feed = load_feed(today=day)
    data = race(feed, day)
    save(data, path)
    print(f"[daud] {data['day']}: " + ", ".join(f"{r['name']} {r['price']} ({r['pct']:+}%, {r['markets']} mandis)" for r in data["runners"]))
    return words(data)
