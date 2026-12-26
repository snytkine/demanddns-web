## Recursive lookups

Normally Demand DNS sends the names it does not know to the upstream servers you chose, and they find the answer. In **Recursive** mode, which is part of PRO, it finds the answer itself: it asks the name servers that are in charge of each domain, beginning at the root of the DNS. No upstream server is involved.

### An example

A device asks for the address of `www.example.com`, and nothing about it is known yet:

1. Demand DNS asks a **root server** about `com`. The root server does not know the address, but names the servers of `com`. That is called a referral.
2. It asks a **server of com** about `example.com`, and gets a referral to the servers of `example.com`.
3. It asks a **server of example.com** about `www.example.com`, and gets the address.

Each server is told only as much of the name as it needs: the root server never learns that you asked for `www.example.com`, only that it was something in `com`. The servers of `com` and `example.com` are remembered, so the next name in `example.com` takes one question instead of three.

A lookup can take more steps than this. The address of a name server may have to be looked up first, the name may be an alias (CNAME) of a name in another domain, and DNSSEC validation fetches keys.

### Recursive or upstream servers?

Neither is better for everyone. Recursive mode means that no single company sees every name you look up. It does **not** hide your lookups from the network you are on: name servers can only be asked without encryption, so your Internet provider, or the operator of a Wi-Fi network, can read the questions and answers.

| Compared                  | Recursive                                                        | Upstream servers with DoH, DoT or DoQ                |
| ------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------- |
| Who sees all your lookups | No single DNS company                                            | The upstream provider                                |
| Your Internet provider    | Can read them: they are **not encrypted**                        | Cannot read them                                     |
| What the name servers see | Your public IP address, and questions about their own domains    | The address of the upstream provider                 |
| Forged answers            | Detected by DNSSEC validation, in signed domains only            | The connection is protected; the provider is trusted |
| Speed                     | The first lookup in a domain is slower; later ones use the cache | Usually fast                                         |
| Works on                  | Networks that let port 53 through                                | Nearly every network, with DoH                       |

Choose upstream servers with DNS over HTTPS, TLS or QUIC when you do not trust the network you are on. Choose Recursive when you would rather not trust one DNS company with everything you look up. Turn on **DNSSEC validation** in either case.

### Switching it on

Open **Upstream DNS** and choose **Recursive** under **How names are looked up**. The change applies to the next query, without a restart, and empties the DNS cache. In the free version the choice is shown but cannot be made; if you move from PRO to the free version, your choice is kept, and names go to the upstream servers until PRO is active again.

Everything that comes before the upstream servers stays as it is: your own zones, private and local names, block lists and the cache answer first. Identical queries at the same time still share one lookup, Local mode works the same, and the **Maximum DNS Lookup timeout** under **Settings** limits how long a whole lookup may take. While the server is paused, names are looked up recursively too.

### Always forward these domains

Some names are known only to a particular DNS server, such as the internal names of a company that you reach through a VPN. The name servers on the Internet do not know them, so a recursive lookup cannot find them. Add such a domain to **Always forward these domains**: it and every name below it are sent to your upstream servers, even in Recursive mode. `corp.example.com` covers `mail.corp.example.com`, but not `example.com`. When two entries match, the longer one decides. You can list up to 100 domains.

For each domain choose the server:

- **All servers** asks your upstream servers as in Upstream mode, with the lookup strategy you chose. If a public server answers first, it may say that a company name does not exist, and then the answer of the company's server is never used.
- **One server** asks only that server. This is the right choice for company names: add the company's DNS server to your upstream list, then choose it here.

A server you chose is the only one ever asked. When it does not answer, is switched off or was deleted, the names are **not** sent to another server, because that would reveal internal names; the client gets SERVFAIL. The list shows a warning until you switch the server on or choose another. Before you remove or switch off a server that the list uses, the app tells you which domains would lose it.

For example, to use a company VPN: add the company's DNS server, such as `10.20.0.53`, under **Upstream servers**, then add `corp.example.com` to the list with that server. Without the VPN these names fail, and all other names work as usual.

With DNSSEC validation set to _Enforce_, internal names below a public domain that is signed fail the check. Add the domain to the DNSSEC exceptions under **Settings** as well.

### If recursive lookup fails, ask the upstream servers

This switch is off by default. With it on, names keep resolving when a recursive lookup does not work: when the name servers cannot be reached or are set up wrongly, when port 53 is blocked, or when the lookup takes too long. Your upstream DNS provider then sees those names, which is why it is your choice.

An answer that a name does not exist is a result, not a failure, so it never causes a fallback. Neither does an answer that fails the DNSSEC check. About 2 seconds of the Maximum DNS Lookup timeout are kept for the upstream servers.

A name found this way is listed as **Upstream** in **Logs**, with the server that answered, and its steps show why the recursive lookup failed.

### Port 53 blocked or intercepted

Recursive lookups need to reach name servers all over the Internet on port 53. Some networks do not allow that:

- **Blocked**: name servers do not answer. Company networks and some Internet providers allow only their own DNS servers.
- **Intercepted**: something on the network answers in place of the name servers. This is common on hotel and guest Wi-Fi, before and sometimes after you sign in, and with some Internet providers. Such answers are never used.

Demand DNS checks this when you choose Recursive, when it starts, when the network changes or the computer wakes, and after repeated failures. While something is wrong it checks again every minute. A warning then appears on **Upstream DNS** and on the **Dashboard**, and **Events** records when it began and when it ended. **Test recursive lookup** on the Upstream DNS page checks at once.

You can turn on the fallback, or switch to **Upstream servers** with a DNS over HTTPS server, which works on nearly every network. On a guest Wi-Fi network sign in first, then test again.

A network that imitates the name servers perfectly cannot be recognized this way. DNSSEC validation still detects forged answers in signed domains, but not in others.

### The steps of a lookup

In **Logs**, click **Recursive** in the Source column to see every step of that lookup. Rows with the source Upstream have steps too when the fallback was used, and so can other rows whose answer needed a recursive lookup, such as an alias in your own zone.

**Chart** and **List** above the steps choose how they are shown. Both hold the same information, and the app remembers your choice. The chart is part of PRO; the free version shows the list of lookups made before a switch from PRO.

### How to read the chart

![The chart of a recursive lookup: a row for every step, with a bar that shows when it began and how long it took](screenshot:recursive_lookup_chart)

The chart has a row for every step, like the network tab of a browser. The bar begins when the step began and is as long as the step took, on a time axis in milliseconds.

- **Long bars** are slow servers. _Slowest step_ above the chart names the slowest one.
- **Bars above each other** ran at the same time. A bar that begins where another one ends waited for it.
- **Empty space** is time in which no question was under way: waiting, the app's own work, or, when the fallback was used, the upstream servers.
- **Steps moved to the right** were needed by the step above them. Click the arrow in front of a step to hide or show them.
- **A diamond** is something the app knew already, so it has no bar. A striped bar is a server that did not answer in time. The outcome is always written next to its color.
- **Ended here** marks the step after which a failed lookup gave up. The reason is below the chart.

Click a step to see its server, response and records below the chart. With the keyboard, press Tab until a step is selected: the up and down arrows move between the steps, and the left and right arrows hide and show the steps below one.

_DNSSEC_ above the chart is the time spent on keys and signatures. In the DNSSEC mode _Log only_ a device gets its answer before that check, so the lookup can take longer than the time in Logs says.

### What the steps show

- **Step**: the order in which the steps began. A step that another one needed is moved to the right, with the number of that other step, such as _5 for 3_.
- **Purpose**: why the step was needed. _Lookup_ looks for the name itself, _Server address_ for the address of a name server, _Alias_ for the name an alias points to, _DNSSEC_ for keys and signatures, and _Root servers_ asks the root for the current list of its servers.
- **Zone**: the part of the DNS whose server was asked. A single dot is the root.
- **Server**: the name and IP address of the server, with _TCP_ when it was not asked over UDP. _From memory_ means that nothing was sent.
- **Question**: the name and type as they were sent. The name is often shorter than the one looked up, because servers are not told more than they need.
- **Response**: how the step ended, with the records received.
- **Start** and **Took**: when the step began, counted from the start of the lookup, and how long it took, in milliseconds.

The possible responses are:

- **Known already**: the servers of the zone were remembered, so the lookup began there and not at the root.
- **Referral**: the server named the servers of a zone further down.
- **Answer**: the server had the answer.
- **Alias**: the name is an alias of another name, which is looked up next.
- **No such name**: the name does not exist.
- **No such record**: the name exists, but has no record of this type. This is normal for names on the way to the one looked up.
- **Timed out**: the server did not answer in time, and another one was asked.
- **Cut short**: the answer did not fit in one UDP packet, so the same question was sent again over TCP.
- **Server error**: the server answered with an error, such as SERVFAIL or REFUSED.
- **Not responsible**: the server does not answer for this zone, or sent the lookup the wrong way.
- **Unusable**: the answer could not be read, or did not match the question.
- **Unreachable**: the server could not be reached.
- **Network changed**: the computer moved to another network while it waited.

One failed step does not mean that the lookup failed: a domain has several servers, and the next one is asked.

### How long the steps are kept

The steps are kept in the app's database as long as their row in the log (see [Log viewer](/documentation/logs)), and at most 500,000 of them. If there are more, the oldest are removed first and **Events** says so; the log rows themselves stay. **Clear log** deletes all steps together with the log. Answers from the cache need no steps, so those rows have none, and a **Shared** row has none because another query did the lookup.

### When something does not work

- **The first visit to a site is slow:** nothing about its domain is known yet, so several servers are asked in turn. The next lookups in that domain are fast. Restarting the server and clearing the cache make it forget what it knew.
- **One domain fails and others work:** open the steps of a failed row in Logs. _Timed out_, _Server error_ or _Not responsible_ at every server of the last zone means that the domain itself is set up wrongly. Large DNS providers sometimes find a way around such mistakes. Turn on the fallback, or add the domain to **Always forward these domains**.
- **Every name fails:** look at the state of port 53 on **Upstream DNS** and click **Test recursive lookup**.
- **Company names fail:** add them to **Always forward these domains** with the company's server.
- **The log shows questions to IPv6 addresses:** name servers have IPv4 and IPv6 addresses, and the fastest is used. When IPv6 does not work on your network it is left out for a while. A network that has only IPv6 and reaches IPv4 addresses through a translator (NAT64) can only reach name servers that have IPv6 addresses themselves; use the fallback or upstream servers there.
- **A name server on your own network is not asked:** recursive lookups never send questions to private addresses. Add its domain to **Always forward these domains** instead.
