## Upstream servers and caching

The upstream servers are listed on the **Upstream DNS** page: one server in the free version, up to four in PRO. They are asked in the order of the list, unless you choose another **Lookup strategy**. Each server has an **ID**, shown in the first column, that never changes and is never given to another server; **Logs** names the server asked by it. Use _Test_ to check that a server answers: the result opens in a window, and a test that gets no result within 15 seconds is stopped and reported as timed out. A server can be a standard DNS server or an encrypted one using DNS over HTTPS, DNS over TLS or DNS over QUIC; see **Encrypted DNS (DoH, DoT and DoQ)**.

In PRO the app can also look names up itself, without these servers. It then asks them only for the domains you choose, and, if you like, when it cannot find a name itself. See **Recursive lookups**.

![The Upstream DNS page: the list of servers, each with a Test button, switches and an arrow to change the order, and below it how names are looked up and the lookup strategy](screenshot:upstream_dns_servers)

The **Rebind protection** switch of each server decides whether its answers may lead to addresses in your own network. Keep it on for public DNS servers; see **Rebinding protection**.

### Lookup strategy

When several upstream servers are enabled, the **Lookup strategy** on the **Upstream DNS** page decides which of them are asked for a name. Choosing one is part of PRO: the free version has one upstream server, and with one enabled server every strategy does the same. A choice is saved as soon as you pick it and applies from the next query on, without a restart.

- **Sequential**, the default, asks one server at a time, in the order of the list. The next server is asked only when the one before it fails. The first server therefore sees every query, and the others only those it could not answer. Choose it when you prefer one server and keep the others as a backup.
- **Parallel** sends every query to all enabled servers at the same time. The first answer is used at once and the other servers are no longer waited for, so a slow or broken server does not hold anything up. This gives the fastest answers, but it uses more network traffic, and every provider sees every query. Choose it when speed matters more than privacy.
- **Round robin** begins each query at the next server in turn, so the queries are spread evenly over all servers and each provider normally sees only a part of them. When that server fails, the others are asked in the order of the list. With the servers A, B, C and D, for example, a query that begins at C goes to C, A, B and then D. Choose it to share the load between servers you trust equally.

A server **fails** when it does not answer within its timeout, cannot be reached, or answers with SERVFAIL or REFUSED. In Parallel such an error does not win either: the app waits for the other servers. That a name does not exist (NXDOMAIN) is an answer like any other, so no further server is asked.

Use Parallel and Round robin only with servers that know the same names. When only one of them knows some names, such as the internal names of a company, another server may be the first to answer that they do not exist. Choose Sequential then, with that server first.

Names answered by your own zones, a block list or the cache are not sent to any server, and do not use up a turn of Round robin. In Recursive mode the strategy applies when a query goes to all upstream servers: for forwarded domains set to _All servers_, and when a recursive lookup fails.

With every strategy the **Server** column in **Logs** names the server that answered. In Parallel, the servers that were still being asked when the answer came have no row; a **TIMEOUT** row appears only for a server that really did not answer in time.

### Timeouts and retries

Each server has a **Timeout**, 500 milliseconds by default and at most 3,000, set when you add or edit it. With **Retry on failure** on, the default, a server that does not answer in time or cannot be reached is asked once more after 100 milliseconds; only then has it failed, and with Sequential and Round robin the next server is asked. A server that answers with an error, such as SERVFAIL or REFUSED, is not asked again: it has failed at once. In Parallel each server is timed and retried on its own while the others are being asked.

The **Maximum DNS Lookup timeout** under **Settings** > **Upstream lookups**, 8 seconds by default (1 to 30), limits how long one question may take in all, every server, retry and DNSSEC check together. When it is up, no further server is asked and the client gets SERVFAIL. Most clients give up after 5 to 10 seconds, so a longer limit rarely helps.

Every attempt that got no answer in time is listed in **Logs** with the result **TIMEOUT**, the server asked and how long the app waited, before the row of the answer the client got. TIMEOUT rows are not counted in **Statistics**, which count the questions clients asked.

Answers are cached for as long as their TTL allows, at most one day. Negative answers (names that do not exist) are cached for the time the domain asks for. The cache holds 1,000 answers by default; change it under **Settings** > **Caching** (1 to 5,000). Restarting the server empties it.

![Settings: the cache size, Cache+ and clearing the cache, with the block lists and the appearance below](screenshot:settings)

### Identical queries at the same time (Shared)

When several devices, or several programs on one computer, ask for the same name and type at the same moment and the answer is not in the cache, Demand DNS asks the upstream servers only once. The first query is sent; the others wait for its answer and get it as soon as it arrives. This happens on its own in the free and the PRO version, with every type of upstream server and with recursive lookups; there is nothing to set up.

A query answered this way is listed as **Shared** (magenta) in **Logs** and **Statistics**. Its **Server** column is empty, because it was not sent to an upstream server itself; the row of the query that was sent, with the source **Upstream**, names the server. Shared answers are not counted as cache hits in the **Cache hit rate**.

Only queries for exactly the same name and type share an answer, and only while the first one is still waiting; after that the answer comes from the cache. If the lookup fails, every waiting query gets the same failure, nothing is kept, and the next query asks the upstream servers again.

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
