## Troubleshooting

- **"DNS server is not running"** on the Dashboard usually means another program already uses port 53, such as Internet Connection Sharing on Windows or another DNS server. Stop that program, then choose _Retry_. The reason is also recorded in **Events**. On Linux the Dashboard also says what to do about it.
- **Names do not resolve:** check that an upstream server is enabled and that _Test_ gets an answer. In Recursive mode click _Test recursive lookup_ under **Upstream DNS**: the network may block port 53. See **Recursive lookups**.
- **An old address is still returned** by a device: the device or its operating system caches answers too. Wait for the TTL to pass or flush that device's DNS cache.
- **A site works elsewhere but not here:** with DNSSEC validation set to Enforce, a domain with broken DNSSEC is blocked. Look for **Bogus** in the DNSSEC column of Logs, then add the domain as an exception under **Settings** > **DNSSEC validation**.
- **A service in your own network, such as Plex, stopped working by its name:** look for **REBIND** in the Result column of Logs. If you trust the name, allow it as described in **Rebinding protection**.
