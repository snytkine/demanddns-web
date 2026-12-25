## Block lists

A **block list** is a list of names, usually advertising, tracking or malware servers, that the DNS server refuses to resolve. A blocked name is answered with `0.0.0.0` (or `::` for an IPv6 address), so the program or web page that asked cannot connect to it. Block lists are a PRO feature: the free version shows a notice under **Settings** > **Block Lists** and does not use lists.

### Adding a list

1. Open **Settings** and click **Add List** in the **Block Lists** box.
2. Choose the file. If it does not look like a block list, an alert says that the file does not appear to be a properly formatted block list and nothing is added.
3. The app reads the file, which shows _Parsing block list file_ and takes a moment for a big list. You cannot add another list until it is finished. If it fails, an alert says that parsing of the block list failed and gives the cause.
4. The list appears in the table, named after its file without the extension, and is switched on.

Nothing needs to be saved: every step takes effect at once. Use the **Enabled** switch to stop using a list without losing it, and the trash icon to delete it. Deleting a list removes everything the app kept for it. The same file cannot be added twice, and up to 4 lists can be added.

![Add List opens a window to choose the block list file](screenshot:adding_blocklist)

![The Block Lists box of Settings: the order of the lists, the number of names in each and a switch to turn each on or off](screenshot:block_lists)

In the remote administration web interface the same box is in **Settings**. There **Add List** opens the file chooser of the browser and sends the file to the app. Like everything else in the web interface it can only be changed in PRO.

### The order of the lists

A query is checked against your own zones first, then your [Allow Lists](/documentation/allow-lists), then the block lists, then the cache, and only then the upstream servers. A name in an Allow List skips the block lists. Your own records therefore always win over a block list, and a blocked name is never sent to an upstream server. The lists are checked from the top of the table down, and **the first list that contains the name decides**: the lists below it are not checked. The order matters when you use lists for different purposes. Click the small up arrow of a list to move it up. A list that is switched off keeps its place and can be moved too. Switching a list on or off, or changing the order, takes effect at once, also for names that are already cached.

### What a blocked name gets

- `A` queries are answered with `0.0.0.0` and `AAAA` queries with `::`, both with a TTL of 60 seconds.
- Every other type, such as MX, TXT or HTTPS, gets a successful answer that holds no records.
- The query is listed in **Logs** as **Block list match**, in red, and counted in red in **Statistics**.
- While the server is paused nothing is blocked, as every query then goes to the upstream servers.

### Supported formats

- **Hosts files:** `0.0.0.0 ads.example.com`, `127.0.0.1 ads.example.com` or `:: ads.example.com`. Blocks that name only.
- **Plain domains,** one per line. Blocks that name only.
- **Adblock rules:** `||example.com^`. Blocks the name and all its subdomains. Rules with a path or modifiers are skipped, and exception rules (`@@`) are ignored: add the domains that should never be blocked to an [Allow List](/documentation/allow-lists) instead.
- **Wildcards:** `*.example.com`. Blocks the name and all its subdomains.
- **dnsmasq:** `address=/example.com/0.0.0.0`. Blocks the name and all its subdomains.

Comments (`#` and `!`), empty lines, a byte order mark, Windows line endings, `localhost` and the like, IP addresses and names with a single part are skipped. International names are converted to the form DNS uses (punycode), and names that are too long are skipped. Duplicates, and names that are already covered by a parent name that blocks its subdomains, are removed to keep the list small. One file may mix the formats.

### Limits

- At most 4 block lists.
- A file may be at most 50 MB.
- A file may have at most 600,000 lines. This is the total number of lines in the file, including comments and empty lines, not the number of records on the list.

The app does not keep the names themselves, only a 64-bit fingerprint of each, which keeps even a large list small and fast to check. The price is that a name that is not on a list can in theory share a fingerprint with one that is. The chance of that is about 1 in 10¹⁴, which is 1 in 100,000,000,000,000 for each query, so false positives are not a practical concern.

### Changing a list

The app reads a file once, when it is added, and does not look at the file again. If you change the file, for example by editing it by hand or downloading a newer version, delete the list and add the file again.

### Where to find block lists

Search the Internet for _DNS block lists_. Download a list from one of them and add the file as described above. Well known sources are:

- `https://github.com/hagezi/dns-blocklists`
- `https://github.com/blocklistproject/Lists`
- `https://github.com/stevenblack/hosts`
- `https://github.com/adguardteam/adguardsdnsfilter`
- `https://oisd.nl/`

You can also write your own block list: create a plain text file with one name per line, or lines in any of the formats above, and add it like any other list.

### After a switch to the free version

Lists are kept but no longer shown or used while the free version is active; the Settings only say that block lists are a PRO feature. They work again, with the same order, when PRO is active again.
