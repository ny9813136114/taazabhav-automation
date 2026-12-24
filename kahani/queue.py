# -*- coding: utf-8 -*-
"""Which kahani film posts next. A film never posts twice.

kahani/films/<number-name>/film.json, in the order of kahani/order.json (film
numbers; two days in a row never have the same kind of video), then the rest by
number. A film with "on":
"YYYY-MM-DD" (a festival, a last date) posts only on that day."""
import json
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

IST = timezone(timedelta(hours=5, minutes=30))
FILMS = Path("kahani/films")
STATE = Path("data/kahani/published.json")


ORDER = Path("kahani/order.json")
START = date(2026, 12, 24)


def films(root=FILMS):
    out = []
    for p in sorted(Path(root).glob("*/film.json")):
        f = json.loads(p.read_text(encoding="utf-8"))
        out.append({**f, "id": p.parent.name, "dir": str(p.parent)})
    order = {n: i for i, n in enumerate(json.loads(ORDER.read_text()))}
    return sorted(out, key=lambda f: (order.get(int(f["id"][:3]), 9999), f["id"]))


def plan(all_films):
    """-> {id: day it is due}, one a day from the first reel."""
    rows, out, day = [], {}, START
    while (f := pick(all_films, rows, day)) and len(out) < 1000:
        out[f["id"]] = day.isoformat()
        rows.append({"id": f["id"]})
        day += timedelta(days=1)
    return out


def load(path=STATE):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return []


def save(rows, path=STATE):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")


def waiting(all_films, rows, today):
    done = {r["id"] for r in rows}
    day = today.isoformat()
    left = [f for f in all_films if f["id"] not in done and f.get("on", day) >= day]
    return left


def pick(all_films, rows, today):
    day = today.isoformat()
    left = waiting(all_films, rows, today)
    dated = [f for f in left if f.get("on") == day]
    free = [f for f in left if not f.get("on")]
    return (dated + free + [None])[0]


if __name__ == "__main__":
    now = datetime.now(IST).date()
    left = waiting(films(), load(), now)
    print(f"{len(left)} films waiting: " + ", ".join(f["id"] for f in left))
    f = pick(films(), load(), now)
    print("next:", f["id"] if f else "NOTHING LEFT")
