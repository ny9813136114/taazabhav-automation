# -*- coding: utf-8 -*-
"""Turns one film folder into a video. Only the machinery is shared: story,
drawing, movement, font and music all live in the film's own folder.

  python -m kahani.kit.render check <film dir> [t t t ...]  stills + sheet.jpg, text that leaves the frame, script errors
  python -m kahani.kit.render video <film dir> <out.mp4>    the finished 1080x1920 video, checked

Needs in the folder: film.json (seconds, fps, font), stage.html + scene.js
(window.seek(t) draws the moment t), audio.m4a."""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from multiprocessing import Pool
from pathlib import Path

W, H = 1080, 1920
# Text boxes that stick out of the frame at this moment (fully invisible text is skipped).
OUTSIDE = """() => [...document.querySelectorAll('text')].filter(e => {
  let o = 1; for (let n = e; n && n.getAttribute; n = n.parentNode) { const a = n.getAttribute('opacity'); if (a !== null) o *= +a; }
  const r = e.getBoundingClientRect(); if (o < .5 || !r.width || e.closest('[data-free]')) return false;
  if (r.right < 0 || r.left > 1080 || r.bottom < 0 || r.top > 1920) return false;
  return r.left < 12 || r.right > 1068 || r.top < 12 || r.bottom > 1908; }).map(e => e.textContent)"""


def meta(film):
    return json.loads((Path(film) / "film.json").read_text(encoding="utf-8"))


# The pull to the website, the same small strip on the films with "strip": true:
# first "a question is coming", then where its answer is. It steps aside as
# soon as the film itself shows the address in its ending.
STRIP = """a => {
  const e = document.createElement('div');
  e.style.cssText = `position:absolute;left:540px;top:60px;transform:translate(-50%,-50%);padding:9px 30px 11px;border-radius:40px;background:#111d;color:#fff;font:700 38px "${a.font}",Arial;white-space:nowrap`;
  document.body.append(e);
  const seek = window.seek;
  window.seek = t => { seek(t);
    const own = [...document.querySelectorAll('text')].some(x => x.textContent.includes('taazabhav.com'));
    const late = t > a.seconds * .42, k = Math.min(1, Math.max(0, (t - 3) / .3));
    e.style.opacity = own ? 0 : k;
    e.innerHTML = late ? `जवाब यहाँ: <b style="color:#ffd84a;font-family:Arial">taazabhav.com/${a.n}</b>` : 'आख़िर में आपसे एक <b style="color:#ffd84a">सवाल</b> है'; };
}"""


def _shoot(job):
    film, times, out, check = job
    from playwright.sync_api import sync_playwright
    m, problems = meta(film), []
    with sync_playwright() as p:
        exe = "/opt/pw-browsers/chromium"
        b = p.chromium.launch(executable_path=exe if os.path.isfile(exe) else None)
        page = b.new_page(viewport={"width": W, "height": H})
        page.on("pageerror", lambda e: problems.append(f"script error: {e}"))
        page.goto((Path(film).resolve() / "stage.html").as_uri())
        ok = page.evaluate("""async f => { for (const w of f.weights) await document.fonts.load(`${w} 40px "${f.name}"`, 'अA₹');
            await document.fonts.ready; return [...document.fonts].filter(x => x.status === 'loaded').length }""", m["font"])
        n = int(Path(film).resolve().name.split("-")[0])
        if m.get("strip"):
            page.evaluate(STRIP, {"n": n, "seconds": m["seconds"], "font": m["font"]["name"]})
        if ok < 2 * len(m["font"]["weights"]):
            problems.append(f"font files did not load ({ok})")
        for i, t in times:
            page.evaluate("t => window.seek(t)", t)
            page.screenshot(path=f"{out}/{i:05d}.jpg", type="jpeg", quality=93)
            if check:
                problems += [f"{t}s text outside the frame: {x}" for x in page.evaluate(OUTSIDE)]
        b.close()
    return problems


def shoot(film, times, out, check=False, workers=4):
    Path(out).mkdir(parents=True, exist_ok=True)
    jobs = [(film, list(enumerate(times))[k::workers], out, check) for k in range(min(workers, len(times)))]
    with Pool(len(jobs)) as pool:
        return sorted({p for r in pool.map(_shoot, jobs) for p in r})


def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,nb_frames", "-of", "json", path],
                       capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def loudness(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "volumedetect", "-vn", "-f", "null", "-"], capture_output=True, text=True, check=True)
    return tuple(float(re.search(k + r": (-?[\d.]+) dB", r.stderr).group(1)) for k in ("mean_volume", "max_volume"))


def verify(path, seconds):
    """Problems that must stop a film from being posted."""
    d, bad = probe(path), []
    v = [s for s in d["streams"] if s["codec_type"] == "video"]
    a = [s for s in d["streams"] if s["codec_type"] == "audio"]
    if not v or (v[0]["width"], v[0]["height"]) != (W, H):
        bad.append("picture is not 1080x1920")
    if not a:
        return bad + ["no sound"]
    length = float(d["format"]["duration"])
    if abs(length - seconds) > .5:
        bad.append(f"length {length:.1f}s, expected {seconds}s")
    if not 12 <= length <= 59:
        bad.append(f"length {length:.1f}s (allowed 12 to 59)")
    mean, peak = loudness(path)
    if mean < -26 or peak < -9:
        bad.append(f"sound too quiet (mean {mean} dB, peak {peak} dB)")
    return bad


def video(film, out):
    m, tmp = meta(film), tempfile.mkdtemp()
    try:
        fps, n = m["fps"], round(m["seconds"] * m["fps"])
        bad = shoot(film, [i / fps for i in range(n)], tmp)
        if bad:
            raise RuntimeError("; ".join(bad)[:600])
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps), "-i", f"{tmp}/%05d.jpg", "-i", f"{film}/audio.m4a",
                        "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "19", "-preset", "medium",
                        "-maxrate", "8M", "-bufsize", "12M", "-r", "30" if fps < 24 else str(fps), "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-ac", "2",
                        "-t", str(m["seconds"]), "-movflags", "+faststart", out], check=True)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    bad = verify(out, m["seconds"])
    if bad:
        raise RuntimeError("; ".join(bad))
    print(f"[kahani] {Path(film).name}: {n} pictures, {os.path.getsize(out) / 1e6:.1f} MB, checked")
    return out


def check(film, times, out):
    m = meta(film)
    times = times or [round(m["seconds"] * (i + .5) / 20, 2) for i in range(20)]
    bad = shoot(film, times, out, check=True)
    from PIL import Image, ImageDraw
    cols = 5
    sheet = Image.new("RGB", (cols * 324, -(-len(times) // cols) * 576))
    for i, t in enumerate(times):
        im = Image.open(f"{out}/{i:05d}.jpg").resize((324, 576))
        ImageDraw.Draw(im).text((6, 6), f"{t}s", fill="red")
        sheet.paste(im, (i % cols * 324, i // cols * 576))
    sheet.save(f"{out}/sheet.jpg", quality=88)
    print("\n".join(bad) or "no problems", f"\n{out}/sheet.jpg")
    return 1 if bad else 0


if __name__ == "__main__":
    what, film, *rest = sys.argv[1:]
    if what == "video":
        video(film, rest[0])
    else:
        sys.exit(check(film, [float(x) for x in rest], os.environ.get("OUT", "engine-out/check-" + Path(film).name)))
