"""Website watch: the one thing that still goes to Telegram (14 Dec 2026).

python site_watch.py          site up? (home page + price API), alert if down
python site_watch.py --fresh  also alert if the newest prices are over a day old
python site_watch.py --test   send one test alert and fail loudly if Telegram refuses

Alerts go to the owner chat (TELEGRAM_CHAT_ID) even while tg_gate.PAUSED is on.
GitHub runners sometimes can't reach the site for a minute ("Network is
unreachable"), so a check only counts as down after 3 tries over ~2 minutes.
"""
import os
import sys
import time
from datetime import datetime, timedelta

import requests

import net_ipv4  # noqa: F401  (IPv4 only, see net_ipv4.py)

from notify import annotate
from telegram_broadcast import IST, SITE, STATES, fetch_state, state_prices

UA = {"User-Agent": "taazabhav-site-watch"}


def send(text):
    """Telegram message to the owner. Raises with Telegram's own reason."""
    tok, chat = os.environ.get("TELEGRAM_BOT_TOKEN"), os.environ.get("TELEGRAM_CHAT_ID")
    if not tok or not chat:
        raise RuntimeError("TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID secret is missing")
    r = requests.post(f"https://api.telegram.org/bot{tok}/sendMessage",
                      data={"chat_id": chat, "text": text, "disable_web_page_preview": "true"}, timeout=20)
    if r.status_code != 200:
        raise RuntimeError(f"Telegram refused the alert: HTTP {r.status_code} {r.text[:300]}")


def get(path, tries=5, wait=120):
    """-> None when the page answered 200, else the last problem.
    16 Dec 2026: one run alerted "site down" for a short blip seen only from the
    GitHub runner (the site was up minutes later). So only alert when the site
    stays down for about 10 minutes, and keep the error text for the report.
    17 Dec 2026: a second false alarm came from "[Errno 101] Network is
    unreachable" on every try. That error means the GitHub runner itself had no
    network route (the site answered 200 from elsewhere), so when every try fails
    only that way it is not counted as the site being down."""
    last, errs = None, []
    for i in range(tries):
        try:
            r = requests.get(SITE + path, timeout=30, headers=UA)
            if r.status_code == 200:
                return None
            last = f"HTTP {r.status_code}"
        except Exception as e:
            last = f"{type(e).__name__}: {str(e)[-120:]}"
        errs.append(last)
        if i < tries - 1:
            time.sleep(wait)
    if errs and all("Network is unreachable" in e for e in errs):
        print("Runner had no network route to the site on every try; not a site outage, no alert.")
        return None
    return last


def newest_price_date():
    best = None
    for state in STATES:
        try:
            d = state_prices(fetch_state(state))[3]
        except Exception:
            continue
        if d and (best is None or d > best):
            best = d
    return best


def problems(fresh, today=None):
    out = []
    down = get("/")
    if down:
        out.append(f"taazabhav.com nahi khul rahi ({down}).")
    elif fresh:
        today = today or datetime.now(IST).date()
        newest = newest_price_date()
        if newest is None:
            out.append("Site khuli hai par mandi bhav nahi padh paaye (price API se data nahi aaya).")
        elif newest < (today - timedelta(days=1)).isoformat():
            out.append(f"Mandi bhav update nahi hue: sabse naya bhav {newest} ka hai.")
    return out


def main(argv):
    if "--test" in argv:
        try:
            send("TaazaBhav test: website alerts ab sirf yahin aayenge (site down ya bhav update na ho to). Baaki Telegram posts band hain.")
        except Exception as e:
            annotate(str(e))
            return 1
        print("Test alert sent.")
        return 0
    found = problems("--fresh" in argv)
    if not found:
        print("Site OK.")
        return 0
    text = "TaazaBhav WEBSITE ALERT\n\n" + "\n".join("• " + p for p in found) + f"\n\n{SITE}"
    annotate(text)
    if "--no-send" in argv:
        print("Problem seen; a second machine checks again before any alert.")
        return 1
    try:
        send(text)
    except Exception as e:
        annotate(str(e))
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
