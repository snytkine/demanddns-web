## Private and local names

Devices on a home or office network often look up names that only make sense inside that network, or that are reserved and can never exist on the internet. Public DNS servers can only answer "no such name" to them, and every such lookup costs a round trip and tells the server your network's addresses and names. Demand DNS answers these names itself, in the free version and in PRO, and never sends them to any upstream DNS server. Your own zones still answer first: a reverse zone such as `5.168.192.in-addr.arpa` with PTR records for your devices, or a zone named `lan`, answers its names as before.

### Which names

- **Reverse lookups of private and special addresses**: `10.x.x.x`, `172.16.x.x` to `172.31.x.x`, `192.168.x.x`, `100.64.x.x` to `100.127.x.x`, link-local, loopback and documentation addresses, and the IPv6 unique local (`fd00::/8`), link-local, loopback and documentation ranges (RFC 6303). This includes the service discovery lookups that Macs, printers and phones send for their network, such as `db._dns-sd._udp.0.5.168.192.in-addr.arpa`.
- **Reserved names**: `.local`, `home.arpa`, `.internal`, `localhost`, `.invalid`, `.onion` and `.alt`.
- **Home network domains** `.lan` and `.home`, which many routers use.

### How they are answered

A name that does not exist gets "no such name" (NXDOMAIN) at once, with a short negative caching time of 5 minutes, so clients notice soon when you add a zone for it. `localhost` is always `127.0.0.1` and `::1`. `.onion`, `.invalid` and `.alt` never exist: forwarding `.onion` names would reveal Tor addresses.

`.local` belongs to Multicast DNS (Bonjour). Demand DNS answers that it does not exist, and never answers with a start-of-authority record for it, so Macs keep looking up `.local` names with Multicast DNS only, which is the fastest. Names such as `demanddns.local` and your other devices' `.local` names keep working: Multicast DNS does not use this server.

### Your router's names

These names are never sent to an upstream server, not even to your router when it is one of them, such as `192.168.5.1`. To give names to the devices on your network, such as `printer.lan` or the reverse names of their addresses, add them to your own zones: a zone named `lan` or `home.arpa`, or a reverse zone such as `5.168.192.in-addr.arpa`. If you need the names your router gives out under `.lan` or `.home`, turn off **Answer home network domains (.lan, .home) locally**: those names are then sent to your upstream servers again.

### Settings

Under **Settings** > **DNS**, both are on by default and take effect at once; changing either empties the DNS cache.

- **Answer private and reserved names locally** covers the reverse lookups and the reserved names.
- **Answer home network domains (.lan, .home) locally** covers `.lan` and `.home`. They are not reserved names, and `.lan` may become a public domain: turn this off if you need to reach public websites under them.

With a setting off, its names are sent to the upstream servers as any other name. Answers given by Demand DNS itself are listed in **Logs** with the source **Local** and counted as Local in **Statistics**.
