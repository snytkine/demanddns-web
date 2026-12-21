## Upstream servers and caching

The upstream servers are asked in the order shown on the **Upstream DNS** page: one server in the free version, up to four in PRO. When a server does not answer within two seconds, or refuses, the next one is asked. Use _Test_ to check that a server answers: the result opens in a window, and a test that gets no result within 15 seconds is stopped and reported as timed out. A server can be a standard DNS server or an encrypted one using DNS over HTTPS, DNS over TLS or DNS over QUIC; see **Encrypted DNS (DoH, DoT and DoQ)**.

![The Upstream DNS page lists the servers in the order they are asked, with a Test button, a switch and arrows to change the order](screenshot:upstream_dns_servers)

Answers are cached for as long as their TTL allows, at most one day. Negative answers (names that do not exist) are cached for the time the domain asks for. The cache holds 1,000 answers by default; change it under **Settings** > **Caching** (1 to 5,000). Restarting the server empties it.

![Settings: the cache size, Cache+ and clearing the cache, with the block lists and the appearance below](screenshot:settings)

### Clearing the cache

Click **Clear cache** at the bottom of the **Caching** box in **Settings** and answer _Yes_ to _Remove all resolved DNS records from cache?_ Every answer from the upstream servers is forgotten at once, so the next lookup of each name asks an upstream server again. Use it after a domain changed its address and you do not want to wait for the old answer to expire. Your own zones are not affected, and the change is noted under **Events**.

### Keeping resolved names longer (Cache+)

With **Cache+** answers from the upstream servers are kept longer than their TTL. The change also applies to answers that are already cached. Names are then looked up less often, so repeat queries are answered faster and keep working for a while if the upstream servers are slow.

- **Free version:** a **Cache+** switch that keeps resolved DNS records in the cache for 1 hour past their TTL. It is saved as soon as you switch it.
- **PRO:** under **Resolved DNS Caching** choose _TTL (Default)_, or the TTL plus 30 minutes, 60 minutes, 2, 4, 8 or 24 hours, and click **Save**.

A longer time chosen in PRO keeps answers for 1 hour past their TTL after switching to the free version, and the switch shows Cache+ as on.

The downside is that a domain's owner may change its address while you keep the old one. Until the extra time is over you can get a stale answer from the cache. Choose a longer time only if you value speed over seeing changes at once. Only answers that contain records are kept longer; names that do not exist are still forgotten when the domain says so, and your own zones are never affected.

An answer served after its TTL has run out is listed as **Cache+** (purple) in **Logs** and **Statistics**, so you can see how often the extra time helped. Clients receive such an answer with a TTL of 30 seconds, so they ask again soon and get a fresh answer as soon as the extra time is over. **Cache** (green) means the answer was still within its TTL.

![Logs: every query with its result and where the answer came from, including Cache+ answers in purple](screenshot:logs)

![Statistics: queries over time by where the answer came from](screenshot:statistics)
