# Features

Demand DNS brings a DNS server for your local network and its administration together in one desktop application for macOS, Windows and Linux. Each feature below says whether it is in the **Free** version or in **PRO**.

## Graphical administration

_Free and PRO_

Manage everything from a native-looking app: zones and records, upstream servers, settings and the log. The Dashboard shows at a glance whether the server is running, the address other devices should use, and how many queries were answered in the last hour, how many from the cache and how many by your own zones.

![The Dashboard: server status, the DNS server address, traffic of the last hour and the limits of your version](screenshot:dashboard)

## Accessible by Design

_Free and PRO_

Demand DNS follows accessibility guidelines, in the app and in the remote web interface.

- **Keyboard only.** Everything can be done without a mouse. Keyboard shortcuts cover the common tasks, such as adding a zone, finding a log entry or going to the sidebar, and one shortcut lists them all.
- **Made for screen readers.** VoiceOver on macOS and NVDA and Narrator on Windows read every view, button and field. The focus moves to the title of each view you open, and notifications and errors are read out.
- **Easy to resize.** Make everything in the window larger, up to 300%, or smaller, with one key, or use the zoom and text size of your browser in the remote web interface.
- **Readable colors.** Text, borders and the focus outline follow the contrast guidelines in both light and dark, and the app follows Increase contrast on macOS and the contrast themes of Windows.

See [Accessibility and keyboard shortcuts](/documentation/accessibility) for every shortcut.

## Full support for IPv6

_Free and PRO_

Demand DNS runs on computers with IPv6 and listens for requests on their IPv6 addresses as well as their IPv4 ones. It is also fully capable of resolving AAAA records, the ones that hold IPv6 addresses, even on a computer that has only IPv4.

See [IPv6 support](/documentation/ipv6) for how to set it up on your network.

## Menu bar control

_Free and PRO_

Demand DNS lives in the menu bar. The server keeps running when you close the window. Open any view, pause or restart the server, or quit, from the menu.

![The menu bar menu with the views, Pause, Restart and Quit](screenshot:menubar_menu)

## Local names for local devices

_Free: 1 zone and 3 records. PRO: any number of zones and up to 10,000 records._

Add your own zones and give workstations, servers, printers and services memorable names. Records can be A, AAAA, CNAME, MX, TXT, NS, SRV, PTR, CAA or HTTPS, with up to six values each. Changes take effect at once, and names you do not define still work: they go to the upstream servers. PRO adds wildcard records, such as `*.example.com`.

![Own Zones: the domains Demand DNS answers for, with their records, default TTL and an on/off switch](screenshot:own_zones)

![The records of a zone: names, values and TTLs, each with an on/off switch](screenshot:own_zone_records)

![Adding a record: its name, and values of any type with their TTLs](screenshot:adding_zone_record)

## Support for international domain names

_Free and PRO_

Use domain names in your own language and alphabet, such as `bücher.example`, `почта.рф` or `例え.テスト`. Type them as they are when you add your own zones and records: Demand DNS converts them to the form DNS uses, so there is nothing to look up or convert yourself. International names also work when they are forwarded to an upstream server or looked up recursively, and the logs and statistics show them in their own script. In PRO, your own DoH, DoT and DoQ servers can have such names too.

See [Zones and records](/documentation/zones) for the details.

## Export and import

_Free and PRO_

Save your zones, settings with your upstream servers, and Allow Lists (PRO) to a plain text file as a backup, or to move them to Demand DNS on another computer. You choose what the file holds. The free version can import a file from PRO: it takes the first zone and the first upstream server. The file never holds accounts, passwords or any private information.

![The Export window, with a switch each for zones, settings and Allow Lists](screenshot:export_zones)

## Fast answers from cache

_Free and PRO_

Answers from the upstream servers are cached for as long as their TTL allows, so repeated lookups are served from memory. Choose how many answers are kept, and clear the cache with one click. When several devices ask for the same name at the same moment, the upstream server is asked only once and everyone gets the answer. **Cache+** keeps answers longer than their TTL for even faster lookups: the free version keeps them an hour past the TTL, and PRO lets you choose up to 24 hours.

![Settings: the cache size and Cache+](screenshot:settings)

## Upstream forwarding

_Free: one upstream server. PRO: up to four._

Names that Demand DNS does not know are forwarded to the upstream servers you choose, and only those queries leave your network. When a server does not answer, the next one is asked.

In PRO you choose how several servers are used:

- **Sequential** asks them one at a time, in your order, and keeps the others as a backup.
- **Parallel** asks all of them at once and uses the first answer, for the fastest lookups.
- **Round robin** takes turns, so the queries are spread over all servers.

See [Lookup strategy](/documentation/upstream) for the details of each one.

![Upstream DNS: the list of servers, each with a Test button and an on/off switch, and below it how names are looked up and the lookup strategy](screenshot:upstream_dns_servers)

## Recursive lookups

_PRO_

Do without an upstream provider: Demand DNS can ask the name servers in charge of each domain itself, beginning at the root, so no single DNS company sees every name you look up. Each server is told only as much of a name as it needs. These questions are not encrypted, so choose encrypted upstream servers instead when you do not trust the network you are on.

Open any lookup in **Logs** to see every step it took, with the server, the question, the response and the time. A chart shows at a glance which server was slow and what waited for what. Domains that only a particular server knows, such as company names behind a VPN, can always go to that server. The app warns you when a network blocks or intercepts port 53, and can ask your upstream servers instead if you allow it.

![The chart of a recursive lookup: a row for every step, with a bar that shows when it began and how long it took](screenshot:recursive_lookup_chart)

See [Recursive lookups](/documentation/recursive-lookups) for the details.

## Encrypted upstream DNS

_Free: Cloudflare, Google and Quad9. PRO: also AdGuard, NextDNS and servers of your own choice._

Talk to your upstream servers over DNS over HTTPS (DoH), DNS over TLS (DoT) or DNS over QUIC (DoQ), so others on the network cannot read the names you look up or change the answers. Certificates are checked against the server's name. In PRO the types can be mixed, for example one DoH server with a standard one as a fallback.

![Adding an upstream server: standard DNS, DNS over HTTPS, DNS over TLS or DNS over QUIC, and a provider from the list](screenshot:upstream_dns_server_configuration)

![The settings of a new upstream server: its type, the provider with the address it connects to, the timeout and Retry on failure](screenshot:adding_custom_upstream_server)

Is your provider not in the list? In PRO choose **Custom server** and enter the URL of any DoH server, or the host name of any DoT or DoQ server, with its IP address and port. Use it for another public service, the encrypted DNS server of your company or one you run yourself.

![Adding a custom server in PRO: its URL, IP address, port and timeout](screenshot:custom_upstream_server_url)

## DNS block lists

_PRO_

Keep advertising, tracking and malware names from resolving. Add up to four block lists from the many available on the Internet, in the hosts, plain domain, Adblock, wildcard and dnsmasq formats. Lists are checked in the order you choose, a blocked name is never sent to an upstream server, and your own records always win. Big lists are fine: a file may have up to 600,000 lines.

![Block Lists: the lists in the order they are checked, each with its number of names and an on/off switch](screenshot:block_lists)

![Choosing a block list file to add](screenshot:adding_blocklist)

Does a list block something you need? Add the domain to an **Allow List**, and the block lists ignore it. Allow a single name, such as `www.sometracker.com`, or a whole domain with `*.sometracker.com`. You can keep up to ten Allow Lists with 1,000 domains each, and every list has its own name and on/off switch. A change applies from the next query on.

See [Allow Lists](/documentation/allow-lists) for how they work.

![Allow Lists: the domains of a list, each with the names it matches, and a switch to turn the list on or off](screenshot:allow_lists)

## Protection against DNS rebinding

_Free and PRO. PRO adds a list of allowed domains._

Some websites try to use DNS to reach the router, cameras and other devices inside your network. Demand DNS blocks names on the Internet that lead to local addresses, for every device that uses it, and shows each one in **Logs** as **REBIND**. The protection is on from the start. You can switch it off for a single upstream server, such as that of your company, and in PRO allow single domains, such as the one Plex uses.

See [Rebinding protection](/documentation/rebinding) for how it works.

![Settings: DNSSEC validation with its mode and exceptions, and below it Rebinding protection with its switch and the allowed domains](screenshot:dnssec_and_rebinding_protection)

## Query visibility

_Free: logs of the last 24 hours. PRO: up to 30 days._

See which devices ask for which names. **Logs** lists every query with its result and where the answer came from: your own zone, the cache, an upstream server or a block list. Filter by name, device, type or result, and sort by any column. In PRO you choose how long logs are kept, from 8 hours to 30 days.

![Logs: every query with its result and where the answer came from](screenshot:logs)

**Statistics** charts the queries of the last hour, day or week, with the names asked for most, the busiest devices and the top blocked domains, so you can see how much the cache and your own zones do for you.

![Statistics: queries over time by where the answer came from](screenshot:statistics)

**Events** records starts, stops, errors, configuration changes and every remote administration login.

![Events: starts, stops, configuration changes and logins](screenshot:events_view)

## Use it from any device

_Free and PRO_

The server listens on port 53 over UDP and TCP, on IPv4 and IPv6. Point other computers, phones or your router's DHCP settings at the address the Dashboard shows, and every device on the network gets your local names, the cache and more privacy.

## Local mode

_Free and PRO_

In Local mode the DNS server answers only this computer. You keep everything the app does, your own zones, the cache, block lists and DNSSEC, but no other device can use the server or even reach it. Use it when you travel and join other Wi-Fi networks, or whenever you do not want to offer DNS to the network you are on.

## Remote administration

_Free: read-only. PRO: full read and write._

Look after the server from another computer on your network with just a web browser. The web interface looks like the app. Each person gets an account of their own (one in the free version, up to ten in PRO), and every change is recorded in Events with the person who made it. Reach it by name at `demanddns.local`, limit it to the computers you choose, and encrypt it with https using a certificate authority the app makes for itself.

![The Remote admin page of the app: the service switch, the addresses to open, https and the accounts](screenshot:remote_admin_setup)

![The login page of the remote administration web interface](screenshot:remote_web_based_admin_login)

![The Own Zones page in a browser through remote administration](screenshot:remote_admin_functionality)

## Updates

_Free and PRO_

The app looks for a newer version when it starts and every 12 hours, and tells you on the Dashboard, where you can upgrade or skip that version. The check only asks GitHub for the list of releases and sends nothing about you or your computer. You can switch it off in Settings and check by hand in About.

![About: the version, edition and platform, with a button to check for updates](screenshot:check_for_updates)

## Light and dark

_Free and PRO_

The app and the web interface follow your system's light or dark appearance, and you can choose either one yourself.

## Locally hosted

Demand DNS runs on a computer you own, on your own network. Your zones, settings and query history stay with you.
