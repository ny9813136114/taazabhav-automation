# -*- coding: utf-8 -*-
"""Repairs failed runs without anyone's help (22 Dec 2026, owner request).

.github/workflows/self_heal.yml starts this when a daily job fails. It reads
the failed run's steps and log and picks one of three answers:

  rerun   a passing problem (install failed, the runner could not reach
          taazabhav.com): wait, run it again on a fresh machine, twice at most
  ignore  nothing is broken (for example, no post today to comment under)
  report  a real bug or an unknown error: this run turns red with the cause,
          so a red "Self-heal" run always means "someone must change something"

It never repeats a job that may already have posted something: a posting step
is only repeated when its own error says taazabhav.com could not be read, and
nothing in the log shows a video or post going out.

  python3 self_heal.py <owner/repo> <run id>     needs `gh` and GH_TOKEN
  python3 self_heal.py --self-test <owner/repo>  only checks that logs can be read
  Env: HEAL_WAITS  seconds before each rerun, default "300,1500"
Standard library only: it runs before any pip install."""
import json
import os
import re
import subprocess
import sys
import time

# Steps that only prepare the machine. Failing here means nothing was posted.
SETUP = re.compile(r"^(Set up |Run actions/|Run pip install|Run bash ops/|Run npm |Install |Browser for |"
                   r"Latest state$|Pick series$|Once per slot$|Restore YouTube credentials$)")
# Jobs that can always run again: they save the same rows or skip what was already sent.
# These four are the website repo's; its own small workflow runs this same file.
REPEATABLE = {"Elaichi + rubber bhav", "Retail prices (daily)", "IndexNow ping", "Mera Khet evening alerts"}
SITE_ERROR = re.compile(r"host='taazabhav\.com'|yt-feed HTTP 5\d\d|yt-feed not reachable")
SENT = re.compile(r"youtu\.be/|Video live:|Uploaded \d+%|published FB|Meta Reel: FB|Meta error|\] Posted to|\] uploaded ")
NOT_A_BUG = re.compile(r"no post on the Page today")
STAMP = re.compile(r"^\ufeff?\d{4}-\d\d-\d\dT[\d:.]+Z ?")
MAX_RUN_WAIT = 75 * 60


def clean(log):
    """Log lines without timestamps and without the echoed script text."""
    return [STAMP.sub("", l) for l in log.splitlines() if "\x1b[36;1m" not in l]


def cause(lines):
    """The first error annotation and the lines right after it: the job's own reason."""
    for i, l in enumerate(lines):
        if l.startswith("##[error]"):
            text = [l[len("##[error]"):]]
            for m in lines[i + 1:i + 8]:
                if m.startswith(("##[", "Post job cleanup", "Cleaning up orphan")):
                    break
                text.append(m)
            return "\n".join(t for t in text if t.strip())
    return ""


def decide(workflow, jobs, log):
    """-> ("rerun" | "ignore" | "report", reason)."""
    lines = clean(log)
    why = cause(lines)
    short = " ".join(why.split())[:300] or "no error text in the log"
    if NOT_A_BUG.search(why):
        return "ignore", short
    bad_jobs = [j for j in jobs if j.get("conclusion") in ("failure", "timed_out", "cancelled")]
    if not bad_jobs:
        return "report", "no failed job found"
    if workflow in REPEATABLE:
        return "rerun", short
    for job in bad_jobs:
        steps = [s for s in job.get("steps", []) if s.get("conclusion") not in ("skipped", None)]
        k = next((i for i, s in enumerate(steps) if s["conclusion"] != "success"), None)
        if k is None:
            return "report", f"job {job.get('name')} failed without a failed step: {short}"
        if any(not SETUP.match(s["name"]) for s in steps[:k]):
            return "report", f"step '{steps[k]['name']}' failed after the job had done its work: {short}"
        if SETUP.match(steps[k]["name"]):
            continue
        # The step that makes and posts things.
        if steps[k]["conclusion"] != "failure":
            return "report", f"step '{steps[k]['name']}' was cut off, it may have posted: {short}"
        if any(SENT.search(l) for l in lines):
            return "report", f"something was already posted, not repeating: {short}"
        if not SITE_ERROR.search(why):
            return "report", f"step '{steps[k]['name']}': {short}"
    return "rerun", short


def gh(*args):
    r = subprocess.run(["gh", "api", *args], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        raise RuntimeError(f"gh api {args[-1]}: {(r.stderr or r.stdout).strip()[:300]}")
    return r.stdout


def patient(*args, tries=5, wait=20, sleep=time.sleep):
    """Reads only: one hiccup of GitHub's API must not stop the repair."""
    for i in range(tries):
        try:
            return gh(*args)
        except RuntimeError as e:
            if i == tries - 1 or "unknown flag" in str(e):
                raise
            sleep(wait)


def job_log(repo, job_id):
    """A job's raw log. Newer gh versions (the runner's, not older ones) refuse text
    with colour codes unless told to pass it on; every Actions log has them. That
    stopped the first real repair on 22 Dec 2026."""
    path = f"repos/{repo}/actions/jobs/{job_id}/logs"
    try:
        return patient("--allow-escape-sequences", path)
    except RuntimeError as e:
        if "unknown flag" not in str(e):
            raise
        return patient(path)


def self_test(repo):
    """Reads one real log with this machine's own gh and changes nothing (tests.yml)."""
    runs = json.loads(patient(f"repos/{repo}/actions/workflows/engine.yml/runs?status=completed&per_page=1"))
    run_id = runs["workflow_runs"][0]["id"]
    job = json.loads(patient(f"repos/{repo}/actions/runs/{run_id}/jobs"))["jobs"][0]
    log = job_log(repo, job["id"])
    if "\x1b[" not in log or not clean(log):
        print(f"::error::log of run {run_id} came back without its colour codes or empty ({len(log)} characters)")
        return 1
    print(f"Read run {run_id}: {len(log)} characters, answer would be {decide('', [job], log)}")
    return 0


def read(repo, run_id):
    jobs = json.loads(patient(f"repos/{repo}/actions/runs/{run_id}/jobs?per_page=100"))["jobs"]
    log = "".join(job_log(repo, j["id"]) for j in jobs
                  if j.get("conclusion") in ("failure", "timed_out", "cancelled"))
    return jobs, log


def wait_for(repo, run_id, attempt, sleep=time.sleep):
    """The run once `attempt` has finished."""
    waited = 0
    while waited < MAX_RUN_WAIT:
        sleep(30)
        waited += 30
        run = json.loads(patient(f"repos/{repo}/actions/runs/{run_id}"))
        if run["run_attempt"] >= attempt and run["status"] == "completed":
            return run
    raise RuntimeError(f"attempt {attempt} did not finish in {MAX_RUN_WAIT // 60} minutes")


def say(text, error=False):
    print(text)
    if error:
        print("::error::" + text.replace("%", "%25").replace("\n", " "))
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if path:
        with open(path, "a", encoding="utf-8") as f:
            f.write(text + "\n\n")


def heal(repo, run_id, waits, sleep=time.sleep):
    run = json.loads(patient(f"repos/{repo}/actions/runs/{run_id}"))
    name = run["name"]
    if run["run_attempt"] > 1:
        say(f"{name}: attempt {run['run_attempt']} is already someone's rerun, leaving it alone.")
        return 0
    for n, wait in enumerate(list(waits) + [None], start=1):
        action, reason = decide(name, *read(repo, run_id))
        if action == "ignore":
            say(f"{name}: nothing is broken ({reason}).")
            return 0
        if action == "report":
            say(f"{name}: needs a code change. {reason} {run['html_url']}", error=True)
            return 1
        if wait is None:
            say(f"{name}: still failing after {len(waits)} rerun(s). {reason} {run['html_url']}", error=True)
            return 1
        say(f"{name}: passing problem, rerun {n} in {wait // 60} min. {reason}")
        sleep(wait)
        now = json.loads(patient(f"repos/{repo}/actions/runs/{run_id}"))
        if now["run_attempt"] != run["run_attempt"]:
            say(f"{name}: someone already started it again, leaving it alone.")
            return 0
        gh("-X", "POST", f"repos/{repo}/actions/runs/{run_id}/rerun-failed-jobs")
        run = wait_for(repo, run_id, run["run_attempt"] + 1, sleep)
        if run["conclusion"] == "success":
            say(f"{name}: FIXED by rerun {n}. {run['html_url']}")
            return 0


if __name__ == "__main__":
    if sys.argv[1] == "--self-test":
        sys.exit(self_test(sys.argv[2]))
    pauses = [int(x) for x in (os.environ.get("HEAL_WAITS") or "300,1500").split(",")]
    sys.exit(heal(sys.argv[1], sys.argv[2], pauses))
