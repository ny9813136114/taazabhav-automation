# -*- coding: utf-8 -*-
"""Gathers every film's web.json into kahani/web.json, which taazabhav.com
reads once a day for its /kahani/<number> pages: python -m kahani.web"""
import json
import re
from pathlib import Path

from kahani import queue as Q

OUT = Path("kahani/web.json")
KEYS = ("title", "teaser", "question", "fact", "tool", "tool_label", "share")


def number(film_id):
    return int(film_id.split("-")[0])


def problems(w):
    out = [f"{k} missing" for k in KEYS if not (isinstance(w.get(k), str) and w[k].strip())]
    if len(w.get("title", "")) > 60:
        out.append("title over 60 letters")
    if not re.fullmatch(r"(/[a-z0-9-]+)+", w.get("tool", "")):
        out.append("tool must be a path on the site, like /khad-rate")
    o = w.get("options") or []
    if not 2 <= len(o) <= 4 or not all(x.get("t") and x.get("say") and isinstance(x.get("ok"), bool) for x in o):
        out.append("2 to 4 options, each with t, ok, say")
    if sum(x.get("ok") is True for x in o) not in (1, len(o)):
        out.append("one option is ok, or all of them")
    return out


def gather(root=Q.FILMS):
    rows, films = [], Q.films(root)
    days = Q.plan(films)
    for f in films:
        p = Path(f["dir"]) / "web.json"
        if not p.exists():
            raise ValueError(f"{f['id']}: web.json missing")
        w = json.loads(p.read_text(encoding="utf-8"))
        bad = problems(w)
        if bad:
            raise ValueError(f"{f['id']}: " + "; ".join(bad))
        rows.append({"n": number(f["id"]), "day": days.get(f["id"], f.get("on", "2099-01-01")), "genre": f["genre"], **{k: w[k] for k in KEYS}, "options": [{k: o[k] for k in ("t", "ok", "say")} for o in w["options"]]})
    return sorted(rows, key=lambda r: r["n"])


def text(rows):
    return json.dumps(rows, ensure_ascii=False, indent=1) + "\n"


if __name__ == "__main__":
    rows = gather()
    OUT.write_text(text(rows), encoding="utf-8")
    print(f"{len(rows)} pages written to {OUT}")
