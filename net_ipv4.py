"""Make `requests` use IPv4 only.

22 Dec 2026: calls from GitHub runners to taazabhav.com kept failing with
"[Errno 101] Network is unreachable" (13, 15, 20, 21 Dec video slots skipped,
false "site down" alerts) while the site was up. Errno 101 means the runner had
no route for the address it tried, which is what happens when it tries an IPv6
address (runners have no IPv6). Forcing IPv4 avoids that path.
Import this module once; it changes urllib3's address family for the process."""
import socket

import urllib3.util.connection as _conn


def _ipv4():
    return socket.AF_INET


_conn.allowed_gai_family = _ipv4
