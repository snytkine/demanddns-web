## Log viewer

**Logs** lists the DNS queries this server answered, newest first. **Time** is when the query was answered; point at it to see the full date. **Name** and **Type** are what was asked for, **Source** is where the answer came from, and **MS** is how long it took, in milliseconds. The other columns are explained below.

The same log view is available in a web browser on another computer through **Remote administration**, with the same columns, filters, sorting and pages.

### How long logs are kept

> This feature is available since version 1.10.0

The free version keeps logs for 24 hours. PRO keeps them for 30 days, unless you choose another time in **Settings** > **Log retention**: 8 hours, 24 hours, 48 hours, 7 days, 14 days or 30 days. Older logs are deleted automatically, about once an hour.

When you choose a shorter time, the app asks what to do with the logs that are older than that:

- **Yes, Delete older logs**: they are deleted at once. This cannot be undone.
- **Keep older logs, apply this only to future logs**: every log written until now is kept for as long as it would have been before. Only new logs get the shorter time.
- **Cancel**: nothing changes.

The numbers of queries in **Statistics** are counted separately and do not depend on this time. The most requested names, the busiest clients and the top blocked domains are counted from the log, so they cover only the time it is kept.

### Logs age

**Logs age**, above the list, sets how far back the list goes: 1, 2, 8, 12 or 24 hours, and in PRO also 48 hours, 3, 7, 14 or 30 days. It takes effect at once and your choice is remembered. It only selects what is shown; an age longer than the log retention time shows every log that is kept.

### Results

The **Result** column shows the DNS response code the client got. **NOERROR** is the normal result, so most rows of a healthy server show it. The possible results are:

- **NOERROR**: the query was answered successfully. It does not always mean that an address was found: when the name exists but has no record of the type asked for, the result is NOERROR with an empty answer. This is common for AAAA (IPv6) and HTTPS queries. Names blocked by a block list are NOERROR too, with **Block list match** as the source.
- **NXDOMAIN**: the name does not exist. Common causes are a typing mistake, a domain that is no longer registered, or a program that looks for a name that was never there.
- **SERVFAIL**: the lookup failed. No upstream server or name server gave a usable answer, the lookup took too long, or DNSSEC validation set to _Enforce_ blocked the answer. If you see many, use _Test_ under **Upstream DNS** and look at the DNSSEC column.
- **REFUSED**: the upstream server declined to answer, usually because its rules do not allow the query or this network.
- **FORMERR**: the upstream server could not understand the query (format error). This is rare.
- **NOTIMP**: the upstream server does not support this kind of query (not implemented). This is rare.
- **TIMEOUT**: an upstream server did not answer in time, 500 milliseconds unless you changed the server's timeout. This is Demand DNS's own result, not a DNS response code, and clients never receive it. Each attempt that timed out has its own row, before the row with the answer the client got from a retry, from the next server, or as SERVFAIL. An occasional TIMEOUT is harmless; many for the same server mean that it is slow or cannot be reached. TIMEOUT rows are not counted in **Statistics**.

Any other response code from an upstream server is shown by its number, such as RCODE9.

In place of **NOERROR** the column shows a label when the rebinding protection found something: **REBIND**, **CNAMERISK**, **NULL ADDRESS**, **Rebind risk** or **LOW TTL**. Click the label to see the reason. See **Rebinding protection**.

### Source

The **Source** column, and the filter of the same name, tell where the answer came from. The colors are the same as in **Statistics**.

- **Own zone**: the answer came from your own zones.
- **Upstream**: an upstream server was asked; the Server column names it.
- **Shared**: another query for the same name and type was already waiting for an answer, and this one got the same answer without being sent. See **Upstream servers and caching**.
- **Recursive** (PRO): Demand DNS asked the name servers of the domain itself. Click the word to see every step of the lookup. See **Recursive lookups**.
- **Cache**: the answer was in the cache and still within its TTL.
- **Cache+**: the answer was in the cache and kept longer than its TTL.
- **Local**: a private or reserved name that Demand DNS answered itself.
- **Block list match**: a block list blocked the name.

### Client

The **Client** column shows the IP address of the device on your network that sent the query. A device that connects to Demand DNS over IPv4 is shown with its IPv4 address, such as `192.168.1.20`. A device that connects to the IPv6 address of Demand DNS is shown with its IPv6 address, such as `2001:db8:4f2a:1c07:9d3e:52ff:fe81:6ab4`.

One device can therefore appear under several addresses: its IPv4 address and one or more IPv6 addresses, since many devices change their IPv6 address regularly for privacy. Queries from the computer Demand DNS runs on can appear as `127.0.0.1` or `::1`.

### Server

The **Server** column names the upstream server that was asked, by its ID and its type: **DNS**, **DoH** (DNS over HTTPS), **DoT** (DNS over TLS) or **DoQ** (DNS over QUIC). For example, `2 (DoH)` is the server with ID 2, asked over HTTPS. This matters most in the PRO version, which supports several upstream servers: it tells you which one answered. The IDs are listed on the **Upstream DNS** page.

Place the mouse over the value to see the server's host name, its URL for a DoH server, or its IP address and port for a standard DNS server. It is the address the server had when the query was logged, even if you changed or deleted the server since.

The column is empty when no upstream server was asked for this query, for example for answers from the cache or from your own zones, and for **Shared** and **Recursive** answers.

### DNSSEC results

The **DNSSEC** column shows the outcome of the DNSSEC check. Place the mouse over a value for a short explanation.

- **Secure**: the domain is signed, and the signatures were verified up to the DNS root.
- **Unsigned**: the domain does not use DNSSEC, so there is nothing to verify. Most domains are unsigned; this is normal and not an error.
- **Bogus**: the check failed. The answer may have been changed on the way, or the domain's signatures are missing, expired or wrong. In _Enforce_ mode the client gets SERVFAIL instead of the answer; in _Log only_ mode nothing is blocked.
- **Indeterminate**: the check could not be completed, because the records it needs could not be fetched. _Enforce_ mode blocks these answers too.
- **Empty**: nothing was checked. This is the case for your own zones, block lists, names answered locally, TIMEOUT rows, domains on the exception list, and every answer while DNSSEC validation is off.

See **DNSSEC validation** for the modes and exceptions.

### Searching and filtering

The filters are above the list. Fill in one or more and click **Apply**, or press Return in a text field. A row must match every filter you set, and all logs within the **Logs age** are searched, not only the page shown. **Reset** clears all filters.

- **Name**: all or part of a name. `example` finds example.com and www.example.com. An international name is found in its own spelling or in its `xn--` form, but only by complete parts between dots: `bücher` finds bücher.example, `büch` does not. Press ⌘F (Ctrl+F on Windows and Linux) to go to this field.
- **Client**: the complete IP address of a device, IPv4 or IPv6, written as the Client column shows it.
- **Type**: the record type asked for, such as A, AAAA or MX.
- **Result**: one of the results above, including TIMEOUT.
- **Security**: one of the labels of the rebinding protection, such as REBIND.
- **Source**: where the answer came from, such as Cache, Upstream or Own zone.
- **Server type** (PRO): DNS, DoH, DoT or DoQ.
- **Server ID**: the ID of one upstream server.
- **DNSSEC**: one of the DNSSEC results above.

For example, choose TIMEOUT as the result and enter a server ID to see how often that server did not answer in time.

### Pages and sorting

The log is split into pages. Use **« Prev**, **Next »** or a page number, above or below the list, to move between them. The text next to the page numbers, such as _51–100 of 1,234_, tells which rows you see and how many match the filters. **Rows per page** can be 25, 50 (the default), 100 or 200.

Click a column heading to sort the whole log by that column, and click it again to reverse the order. Sorting by **Server** is available in PRO. Changing the filters, the order or the rows per page takes you back to the first page.

### Refreshing the log

**Refresh now** reloads the list once. The **Refresh** menu next to it reloads it automatically, and your choice is remembered:

- **Off**: the list changes only when you reload it.
- **Live**: the list reloads as new queries are logged, at most once every half second. In the web interface of remote administration it reloads every half second.
- **5 s to 60 s**: the list reloads at that interval, in steps of 5 seconds.

**Live is not exactly real time.** A busy DNS server answers several queries every second, often many more. If each one appeared the moment it was answered, the rows would move too fast for anyone to read. Live therefore collects the new queries and shows them together. No query is skipped because of this: they are all in the list after the next reload.

On a busy server new queries keep pushing older rows down and on to later pages. Choose **Off** or a longer interval, or set a filter, while you study particular rows.
