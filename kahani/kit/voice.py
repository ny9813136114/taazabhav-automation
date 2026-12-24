# -*- coding: utf-8 -*-
"""Speaks a film's script with free Hindi voices and times it.

  python -m kahani.kit.voice <film dir>

Reads script.json:
  {"seconds": 34, "voices": {"kisan": {"voice": "hi-IN-MadhurNeural", "rate": "+6%", "pitch": "-4Hz", "fx": "ffmpeg filters, optional"}},
   "lines": [{"who": "kisan", "text": "...", "gap": 0.3}, {"who": "...", "text": "...", "at": 12.5}]}
gap = silence before the line, at = exact start instead.

Writes voice.wav (all lines, dry; not committed) and voice.js:
  LINES = [{who, s, e, text, words: [[second, word], ...]}]   VOICE = loudness 0..1, 24 a second (moves the mouths)"""
import asyncio
import json
import os
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

R = 44100


async def speak(text, v, path):
    import edge_tts
    words = []
    c = edge_tts.Communicate(text, v["voice"], rate=v.get("rate", "+0%"), pitch=v.get("pitch", "+0Hz"),
                             boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY"))
    with open(path, "wb") as f:
        async for x in c.stream():
            if x["type"] == "audio":
                f.write(x["data"])
            elif x["type"] == "WordBoundary":
                words.append([x["offset"] / 1e7, x["text"]])
    return words


def pcm(path, fx=None):
    cmd = ["ffmpeg", "-loglevel", "error", "-i", str(path), "-ac", "1", "-ar", str(R)] + (["-af", fx] if fx else []) + ["-f", "f32le", "-"]
    x = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, "<f4").astype(float)
    if not np.isfinite(x).all() or np.abs(x).max() < .01:
        raise RuntimeError(f"bad sound from {path} (filter {fx})")
    return x


def build(film):
    film = Path(film)
    s = json.loads((film / "script.json").read_text(encoding="utf-8"))
    total, now, out, lines = s["seconds"], 0.0, np.zeros(int(s["seconds"] * R)), []
    with tempfile.TemporaryDirectory() as tmp:
        for i, l in enumerate(s["lines"]):
            v = s["voices"][l["who"]]
            words = asyncio.run(speak(l.get("say", l["text"]), v, f"{tmp}/{i}.mp3"))
            x = pcm(f"{tmp}/{i}.mp3", v.get("fx"))
            loud = np.flatnonzero(np.abs(x) > .012)
            a, b = max(0, loud[0] - 600), min(len(x), loud[-1] + 2500)
            x = x[a:b]
            x *= v.get("level", .16) / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2))
            start = l["at"] if "at" in l else now + l.get("gap", .25)
            if start < now - .02:
                raise RuntimeError(f"line {i} starts at {start:.2f}s but line {i - 1} ends at {now:.2f}s")
            o = int(start * R)
            if o + len(x) > len(out):
                raise RuntimeError(f"line {i} ends at {start + len(x) / R:.1f}s, after the film's {total}s")
            out[o:o + len(x)] += x
            now = start + len(x) / R
            lines.append({"who": l["who"], "s": round(start, 2), "e": round(now, 2), "text": l["text"],
                          "words": [[round(start + max(0, t - a / R), 2), w] for t, w in words]})
    hop = R / 24
    env = np.array([np.sqrt(np.mean(out[int(k * hop):int((k + 1) * hop)] ** 2)) for k in range(int(total * 24))])
    env = np.clip(env / np.percentile(env[env > .01], 92), 0, 1)
    (film / "voice.js").write_text("const LINES=" + json.dumps(lines, ensure_ascii=False) + ";\nconst VOICE=" + json.dumps([round(float(e), 2) for e in env]) + ";\n", encoding="utf-8")
    w = wave.open(str(film / "voice.wav"), "wb")
    w.setparams((1, 2, R, 0, "NONE", ""))
    w.writeframes((np.clip(out, -1, 1) * 32767).astype("<i2").tobytes())
    w.close()
    for l in lines:
        print(f"{l['s']:6.2f} {l['e']:6.2f}  {l['who']:<10} {l['text']}")
    print(f"talk ends {now:.2f}s of {total}s")


def finish(film, music, music_level=.75, duck=.45):
    """The film's sound.py calls this with its own music + effects (mono, 44100 a second): mixes the voice over it, writes audio.m4a."""
    film = Path(film)
    w = wave.open(str(film / "voice.wav"))
    v = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768
    m = np.zeros(len(v))
    n = min(len(v), len(music))
    m[:n] = music[:n]
    k = 2205
    env = np.repeat(np.sqrt(np.add.reduceat(v ** 2, np.arange(0, len(v), k)) / k), k)[:len(v)]
    env = np.convolve(np.minimum(env * 7, 1), np.ones(6615) / 6615, "same")
    x = m * (music_level - duck * env)
    x[-R // 2:] *= np.linspace(1, 0, R // 2)
    x = np.tanh(x + v * 1.6) * .92
    assert np.isfinite(x).all(), "sound has bad numbers"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "-", "-c:a", "aac", "-b:a", "160k", str(film / "audio.m4a")],
                   input=x.astype("<f4").tobytes(), check=True)
    print(f"audio.m4a {len(x) / R:.1f}s, music rms {np.sqrt(np.mean(m ** 2)):.3f}, voice rms {np.sqrt(np.mean(v ** 2)):.3f}")


if __name__ == "__main__":
    build(sys.argv[1])
