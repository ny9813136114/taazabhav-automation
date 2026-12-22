import socket
import unittest

import urllib3.util.connection as conn

import net_ipv4  # noqa: F401


class Ipv4Test(unittest.TestCase):
    def test_requests_use_ipv4_only(self):
        self.assertEqual(conn.allowed_gai_family(), socket.AF_INET)


if __name__ == "__main__":
    unittest.main()
