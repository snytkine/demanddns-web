## Rebinding protection

Rebinding protection blocks names on the Internet that lead to addresses of your own network. It is on by default, in the free version and in PRO, and most people never have to change it.

### What DNS rebinding is

Browsers keep websites apart by their names: a page from one name cannot read data from another. **DNS rebinding** gets around this. You open a page on a website the attacker controls, and its name first leads to the attacker's server. A moment later the same name leads to an address inside your network, such as `192.168.1.1`. The browser still sees the same name, so the page can now talk to your router, camera, printer or a program on your own computer, and send what it finds to the attacker.

Demand DNS sees every such answer before your devices do, so it can stop the attack for the whole network. Palo Alto Networks explains the attack in more detail: [What is DNS rebinding?](https://www.paloaltonetworks.com/cyberpedia/what-is-dns-rebinding).

### What is blocked

- **Local addresses**: an answer from the Internet that contains `10.x.x.x`, `172.16.x.x` to `172.31.x.x`, `192.168.x.x`, `127.x.x.x`, `169.254.x.x`, `100.64.x.x` to `100.127.x.x`, `198.18.x.x`, `198.19.x.x` or `0.x.x.x`, or a local IPv6 address: `::1`, `fc00::/7`, `fe80::/10`, `fec0::/10`, or one that contains a local IPv4 address. One such address is enough to block the whole answer.
- **Aliases that never end**: CNAME records that go in a circle, or more than 10 of them in a row.

Answers from upstream servers and recursive lookups are checked, also while the server is paused. The addresses in your own zones are not: they may lead anywhere. When a record in your zone is an alias of a name on the Internet, the answer for that name is checked. Names under `.lan`, `.home`, `.local` and the other private names are never blocked, so your router can still answer them if you send them there.

A client gets an empty answer without an error, which it does not ask another server about, and an Extended DNS Error that says _DNS rebinding protection_. No other upstream server is asked.

### In the logs and events

The **Result** column in **Logs** shows a label for these answers. Click the label to see the reason, and use the **Security** filter to find them.

- **REBIND** (red): the name led to a local address and was blocked.
- **CNAMERISK** (red): the aliases of the name go in a circle or there are too many. The answer was blocked.
- **NULL ADDRESS**: the answer held only `0.0.0.0` or `::`, which filtering DNS services send for names they block. An empty answer was sent instead. This is not an attack.
- **Rebind risk** (amber): the answer would have been blocked, but the protection is switched off for the server or in Settings, so it was passed on.
- **LOW TTL**: the answer may be kept for less than 5 seconds. An attack needs such short times, but many honest services use them too, so the answer is never blocked for it.

Blocked names are also recorded in **Events** as a warning, at most once every 10 minutes, with the name and the device that asked for it.

### Services that need local addresses

A few honest services give public names to devices in your network. They stop working from inside your network while the protection is on:

- **Plex** uses names under `plex.direct` for secure connections to your own media server.
- **Company DNS servers** have names that lead to private addresses, often over a VPN.
- **Some smart home and network storage products** use a public name for the device in your home.
- **DNS block lists for mail servers** (DNSBL) answer with addresses such as `127.0.0.2`.

### Allowing a domain (PRO)

Under **Settings** > **Rebinding protection** add the domain to **Allowed domains**, for example `plex.direct`. The domain and all its subdomains may then lead to local addresses, and everything else stays protected. You can also click a **REBIND** label in Logs and choose **Allow this domain**, which allows only that name and the names below it. The list holds up to 500 domains.

![Rebinding protection in Settings, below DNSSEC validation: the switch for the protection and the list of allowed domains](screenshot:dnssec_and_rebinding_protection)

The name a device asks for is what counts. A name that is only an alias of a name in an allowed domain is still blocked, because anybody can create such an alias. Allow a domain only if you trust its owner.

For a company DNS server, you can instead list the company's domain under **Always forward these domains** in Recursive mode, choose the company's server for it, and switch **Rebind protection** off for that server.

### Switching it off for one server

The **Rebind protection** column on the **Upstream DNS** page has a switch for each server. Keep it on for every public DNS server. Switch it off only for a DNS server you trust whose names lead to private addresses, such as that of your company. If you have several servers, any name that this server happens to answer is then unprotected. Recursive lookups do not use these switches.

### Switching it off completely

The switch under **Settings** > **Rebinding protection** turns the protection off for all upstream servers and recursive lookups. In the free version, which has no list of allowed domains, this is the way to use a service such as Plex by its public name. Nothing is blocked then, but Logs still marks risky answers as **Rebind risk**. Events records every time the protection is switched on or off.

This switch, the switch of each server and the allowed domains are part of an exported file with settings. Importing such a file can switch the protection off, so import only files you trust. See the topic **Export and import**.

### What it does not protect against

- Devices and browsers that use their own encrypted DNS do not ask Demand DNS, so their answers are not checked.
- Devices in your network with a public IPv6 address cannot be told apart from computers on the Internet.
- An attacker who is already inside your network does not need DNS rebinding.

So keep using a strong password on your router and other devices, and https where they offer it.
