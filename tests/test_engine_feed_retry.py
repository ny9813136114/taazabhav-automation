import unittest
from unittest import mock

import requests

from engine import feed


class FeedRetryTest(unittest.TestCase):
    def test_retries_connection_error_then_succeeds(self):
        ok = mock.Mock(status_code=200)
        ok.json.return_value = {"reports": []}
        err = requests.exceptions.ConnectionError("[Errno 101] Network is unreachable")
        with mock.patch.object(feed.requests, "get", side_effect=[err, err, ok]) as get:
            self.assertEqual(feed._get(sleep=lambda s: None), {"reports": []})
            self.assertEqual(get.call_count, 3)

    def test_gives_up_after_tries(self):
        err = requests.exceptions.ConnectionError("down")
        with mock.patch.object(feed.requests, "get", side_effect=err) as get:
            with self.assertRaises(requests.exceptions.ConnectionError):
                feed._get(tries=3, sleep=lambda s: None)
            self.assertEqual(get.call_count, 3)


if __name__ == "__main__":
    unittest.main()
