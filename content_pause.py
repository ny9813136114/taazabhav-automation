"""One switch for the old daily content (24 Dec 2026, owner: pause what goes
out now, post one kahani reel a day instead).

While OLD_CONTENT_PAUSED is True these stop, and their runs end green:
mandi samachar (V), yojana (Y/D), MP Kisan Kalyan (M), kist (B), the bhav
videos (A/C/E), the tool / bhav / yojana photo posts (P, H, YA, YP), the
weekly17 previews and the evening comment. Manual "publish" runs still work.

Not touched: kahani reels (K), website watch, self-heal, reports, comments
reading. To bring the old content back, set OLD_CONTENT_PAUSED = False.
"""
import sys

OLD_CONTENT_PAUSED = True
KEEP = {"K"}


def paused(series):
    return OLD_CONTENT_PAUSED and series.upper() not in KEEP


if __name__ == "__main__":  # python3 content_pause.py weekly17 -> run=true|false for GitHub Actions
    print(f"run={'false' if paused(sys.argv[1]) else 'true'}")
