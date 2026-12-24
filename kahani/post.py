# -*- coding: utf-8 -*-
"""The daily kahani reel: python -m kahani.post preview|publish

Renders the next film, then posts it to YouTube, Facebook and Instagram.
The film is marked as used and pushed BEFORE the first upload, so a run that
dies halfway can never post the same film again. If every platform refused
it, the mark is taken back and the film waits for the next run."""
import json
import os
import subprocess
import sys
from datetime import datetime
from pathlib import Path

import requests

from kahani import queue as Q

OUT = "engine-out/kahani.mp4"


def push_state(msg):
    """Raises when the state cannot be saved: then nothing may be posted."""
    if os.environ.get("KAHANI_NO_GIT") == "1":
        return
    def git(*a, check=True):
        return subprocess.run(["git", *a], check=check)
    git("config", "user.name", "TaazaBhav Bot")
    git("config", "user.email", "bot@taazabhav.com")
    git("add", "data")
    if git("diff", "--cached", "--quiet", check=False).returncode == 0:
        return
    git("commit", "-m", msg)
    for i in range(4):
        git("pull", "--rebase", "origin", "main")
        if git("push", "origin", "HEAD:main", check=False).returncode == 0:
            return
    raise RuntimeError("could not save the posted-films list, so nothing was posted")


def short_link(film):
    """taazabhav.com/7: the film's own page, "part two" of the story."""
    return f"taazabhav.com/{int(film['id'].split('-')[0])}"


def with_live_link(film, get=requests.get):
    """The short address when its page is up, else the tool's own address,
    so a post never carries a link that opens nothing."""
    short = short_link(film)
    try:
        r = get("https://" + short, timeout=20)
        up = r.status_code == 200 and r.url.rstrip("/").endswith("/kahani/" + short.split("/")[1])
    except Exception:
        up = False
    if not up:
        print(f"::warning::{short} is not up, using {film['link']}")
        return {**film, "comment": film["comment"].replace("https://" + short, "https://" + film["link"])}
    return {**film, "link": short}


def description(film):
    """The question and the address come first: apps show only the first lines."""
    try:
        ask = json.loads((Path(film["dir"]) / "web.json").read_text(encoding="utf-8"))["question"]
    except (KeyError, FileNotFoundError):
        ask = ""
    top = f"❓ {ask}\n👉 जवाब: https://{film['link']}\n\n" if film.get("ending", "question") == "question" and ask and "/" in film["link"] and film["link"].rsplit("/", 1)[1].isdigit() else ""
    tags = " ".join("#" + t.replace(" ", "") for t in film["hashtags"])
    return f"{top}{film['caption']}\n\n👉 {film['cta']}: https://{film['link']}\n\nस्रोत: {film['source']}\n\n{tags}"


def to_youtube(path, film):
    from engine.publish import add_to_playlists
    from upload_youtube import upload_video
    vid = upload_video(path, film["title"][:92] + " #Shorts", description(film), film["tags"], thumbnail_path=None, comment_text=film["comment"], category="27")
    add_to_playlists("K", vid, print)
    return vid


def to_meta(path, film):
    import meta_publish
    if not meta_publish.enabled():
        return {"facebook": None, "instagram": None, "errors": ["Meta: no token"]}
    return meta_publish.publish_all(path, f"{film['title']}\n\n{description(film)}"[:2200], comment=film["comment"], what="Kahani reel")


def publish(path, film, rows, now, youtube=to_youtube, meta=to_meta, push=push_state):
    row = {"id": film["id"], "title": film["title"], "at": now.isoformat(timespec="minutes"), "youtube": None, "facebook": None, "instagram": None, "errors": []}
    rows.append(row)
    Q.save(rows)
    push(f"Kahani: {film['id']} going out")
    try:
        row["youtube"] = youtube(path, film)
    except Exception as e:
        row["errors"].append(f"YouTube: {e}"[:300])
    try:
        r = meta(path, film)
        row.update(facebook=r.get("facebook"), instagram=r.get("instagram"))
        row["errors"] += [str(x)[:300] for x in r.get("errors") or []]
    except Exception as e:
        row["errors"].append(f"Meta: {e}"[:300])
    if not (row["youtube"] or row["facebook"] or row["instagram"]):
        rows.remove(row)
        Q.save(rows)
        push(f"Kahani: {film['id']} was refused everywhere, back in the queue")
        raise RuntimeError("nothing was posted: " + " | ".join(row["errors"]))
    Q.save(rows)
    push(f"Kahani: {film['id']} posted")
    return row


def prepare(film, day):
    """A film with prepare.py (today's real prices) fills in its data first.
    prepare(day) raises when the data is not good enough, else returns the
    film.json keys that change (title, caption)."""
    p = Path(film["dir"]) / "prepare.py"
    if not p.exists():
        return film
    ns = {"__file__": str(p), "__name__": "prepare"}
    exec(compile(p.read_text(encoding="utf-8"), str(p), "exec"), ns)
    return {**film, **ns["prepare"](day)}


def main(mode):
    now = datetime.now(Q.IST)
    rows = Q.load()
    if mode == "publish" and any(r["at"][:10] == now.date().isoformat() for r in rows):
        print("[kahani] today's reel is already out")
        return 0
    from kahani.kit.render import video
    Path(OUT).parent.mkdir(exist_ok=True)
    films = Q.films()
    while True:
        film = Q.pick(films, rows, now.date())
        if not film:
            raise RuntimeError("no kahani film is left to post: a new one must be made (kahani/NIYAM.md)")
        try:
            film = prepare(film, now.date())
            break
        except Exception as e:  # today's prices are not in: the next film goes out, this one waits
            print(f"::warning::{film['id']} cannot be made today: {e}")
            films = [f for f in films if f["id"] != film["id"]]
    video(film["dir"], OUT)
    film = with_live_link(film)
    if mode != "publish":
        print(f"[kahani] preview only: {film['id']}\n{film['title']}\n{description(film)}")
        return 0
    row = publish(OUT, film, rows, now)
    left = len(Q.waiting(Q.films(), rows, now.date()))
    print(f"[kahani] {json.dumps(row, ensure_ascii=False)}\n[kahani] {left} films left")
    if row["errors"]:
        print("::warning::" + " | ".join(row["errors"]))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "preview"))
