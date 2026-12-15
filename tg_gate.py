"""One switch for everything this repo sends to Telegram.

14 Dec 2026, owner: the channel gets no engagement, so pause every Telegram
send (channel posts, previews, reports, automation failure alerts). Only
website-problem alerts (site down, prices not updating) still go out; they
call notify.send_telegram_alert(..., site=True).

To turn Telegram back on, set PAUSED = False.
"""
PAUSED = True


def blocked(what=""):
    """True (and a log line) when this send should be skipped."""
    if PAUSED:
        print(f"Telegram paused (tg_gate.PAUSED): skipped {what}".rstrip())
        return True
    return False
