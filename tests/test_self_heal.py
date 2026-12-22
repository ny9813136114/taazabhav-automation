# -*- coding: utf-8 -*-
import json
import re
import unittest
from pathlib import Path
from unittest import mock

import self_heal as sh

ENGINE = "Content Engine (4 series)"
UNREACHABLE = ("##[error]TaazaBhav engine: series B failed, slot skipped.\n\n"
               "HTTPSConnectionPool(host='taazabhav.com', port=443): Max retries exceeded with url: /api/yt-feed "
               "([Errno 101] Network is unreachable)\n##[error]Process completed with exit code 1.")


def job(*steps, conclusion="failure"):
    return [{"id": 1, "name": "video", "conclusion": conclusion,
             "steps": [{"name": n, "conclusion": c} for n, c in steps]}]


BUILD_FAILED = job(("Run actions/checkout@v4", "success"), ("Latest state", "success"), ("Make video", "failure"),
                   ("Mark slot done", "skipped"), ("Commit engine state", "success"))


class DecideTest(unittest.TestCase):
    def act(self, jobs, log, wf=ENGINE):
        return sh.decide(wf, jobs, log)[0]

    def test_site_unreachable_is_rerun(self):
        self.assertEqual(self.act(BUILD_FAILED, UNREACHABLE), "rerun")

    def test_install_failure_is_rerun(self):
        jobs = job(("Once per slot", "success"), ("Run pip install requests==2.*", "failure"))
        self.assertEqual(self.act(jobs, "##[error]install failed after 3 tries"), "rerun")

    def test_code_bug_is_reported(self):
        self.assertEqual(self.act(BUILD_FAILED, "##[error]TaazaBhav engine: series A failed.\nbad value in: 0"), "report")

    def test_never_repeats_after_a_post(self):
        for sign in ("Video live: https://youtu.be/abc", "[bhav] published FB 1 IG None", "[engine] Meta Reel: FB 1 IG 2"):
            self.assertEqual(self.act(BUILD_FAILED, sign + "\n" + UNREACHABLE), "report", sign)

    def test_other_host_errors_are_not_repeated(self):
        # An upload whose answer got lost may have gone through.
        log = "note: host='taazabhav.com' slow\n##[error]failed\nHTTPSConnectionPool(host='graph.facebook.com', port=443)"
        self.assertEqual(self.act(BUILD_FAILED, log), "report")

    def test_failed_save_after_posting_is_reported(self):
        jobs = job(("Latest state", "success"), ("Post", "success"), ("Commit state", "failure"))
        self.assertEqual(self.act(jobs, UNREACHABLE), "report")

    def test_cut_off_posting_step_is_reported(self):
        jobs = job(("Latest state", "success"), ("Post", "cancelled"), conclusion="cancelled")
        self.assertEqual(self.act(jobs, UNREACHABLE), "report")

    def test_no_post_to_comment_under_is_ignored(self):
        jobs = job(("Latest state", "success"), ("Comment", "failure"))
        self.assertEqual(self.act(jobs, "##[error]shaam: no post on the Page today, no comment posted."), "ignore")

    def test_echoed_script_text_is_not_evidence(self):
        self.assertEqual(self.act(BUILD_FAILED, "2026-12-21T15:17:37.80Z \x1b[36;1mecho youtu.be/x\n" + UNREACHABLE), "rerun")

    def test_repeatable_job(self):
        self.assertEqual(self.act(job(("Fetch and save", "failure")), "##[error]exit 1", "Elaichi + rubber bhav"), "rerun")


class HealTest(unittest.TestCase):
    """A fake GitHub: `results` are the conclusions of the reruns, in order."""

    def run_heal(self, results, log=UNREACHABLE, attempt=1, touched=False):
        state = {"attempt": attempt, "conclusion": "failure", "posts": 0}
        slept = []

        def gh(*args):
            path = args[-1]
            if args[0] == "-X":
                state["posts"] += 1
                state["attempt"] += 1
                state["conclusion"] = results[state["posts"] - 1]
                return ""
            if path.endswith("/logs"):
                return log
            if "/jobs" in path:
                return json.dumps({"jobs": BUILD_FAILED})
            return json.dumps({"name": ENGINE, "run_attempt": state["attempt"], "status": "completed",
                               "conclusion": state["conclusion"], "html_url": "u"})

        def sleep(s):
            slept.append(s)
            if touched:
                state["attempt"] = 2
        with mock.patch.object(sh, "gh", gh):
            return sh.heal("o/r", "1", [300, 1500], sleep), state["posts"], slept

    def test_first_rerun_fixes_it(self):
        self.assertEqual(self.run_heal(["success"])[:2], (0, 1))

    def test_second_rerun_fixes_it(self):
        code, posts, slept = self.run_heal(["failure", "success"])
        self.assertEqual((code, posts), (0, 2))
        self.assertIn(1500, slept)

    def test_gives_up_after_two(self):
        self.assertEqual(self.run_heal(["failure", "failure"])[:2], (1, 2))

    def test_bug_is_never_rerun(self):
        self.assertEqual(self.run_heal([], log="##[error]KeyError: 'x'")[:2], (1, 0))

    def test_a_rerun_is_not_healed_again(self):
        self.assertEqual(self.run_heal([], attempt=2)[:2], (0, 0))

    def test_leaves_a_run_someone_else_restarted(self):
        self.assertEqual(self.run_heal([], touched=True)[:2], (0, 0))


class LogTest(unittest.TestCase):
    def test_new_gh_gets_the_flag(self):
        with mock.patch.object(sh, "gh", return_value="log") as gh:
            self.assertEqual(sh.job_log("o/r", 7), "log")
        gh.assert_called_once_with("--allow-escape-sequences", "repos/o/r/actions/jobs/7/logs")

    def test_old_gh_without_the_flag(self):
        def gh(*args):
            if args[0].startswith("--"):
                raise RuntimeError("unknown flag: --allow-escape-sequences")
            return "log"
        with mock.patch.object(sh, "gh", gh), mock.patch.object(sh.time, "sleep"):
            self.assertEqual(sh.job_log("o/r", 7), "log")


class CoverageTest(unittest.TestCase):
    def test_every_scheduled_workflow_is_covered(self):
        left_out = {"Website watch (Telegram alert)",
                    # switched off in GitHub
                    "Daily TaazaBhav Upload", "Daily Explainer (Sawal-Jawab)", "TaazaBhav Social Content Engine"}
        listed = set(re.findall(r'^      - "(.+)"$', Path(".github/workflows/self_heal.yml").read_text(encoding="utf-8"), re.M))
        names = {}
        for p in Path(".github/workflows").glob("*.yml"):
            t = p.read_text(encoding="utf-8")
            names[re.search(r"^name: (.+)$", t, re.M).group(1)] = bool(re.search(r"^\s+- cron:", t, re.M))
        self.assertEqual({n for n, cron in names.items() if cron} - left_out - listed, set())
        self.assertEqual(listed - set(names), set())


if __name__ == "__main__":
    unittest.main()
