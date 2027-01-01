## Export and import

**Export…** under **Export and import** in **Settings** saves your zones with their records, the app settings and your Allow Lists to a plain text file. Keep it as a backup, or import it into Demand DNS on another computer. **Import…** reads such a file back. Both are available in the desktop app only, not in the remote administration web interface.

### Exporting

1. Open **Settings**, go to **Export and import** near the bottom and click **Export…**.
2. **Zones**, **Settings** and **Allow Lists** are all switched on. Switch off what the file should not hold. **Allow Lists** is shown only when you have any.
3. Click **Export…** and choose where to save the file.

![The Export window: switches for Zones, Settings and Allow Lists choose what the file holds](screenshot:export_zones)

### Where the file is saved

The Save panel opens in your **Downloads** folder: `~/Downloads` on macOS, and the Downloads folder of your account on Windows, also when you moved it to another drive or to OneDrive. You can choose any other folder and change the name before saving. The file is saved exactly where you choose, and nowhere else. If you cancel, nothing is saved.

### File name

The suggested name is `demanddns-export-YYYYMMDDHHMMSS.json`, with the date and time of the export on this computer. For example, an export made on 23 November 2026 at 2:05:09 PM is named `demanddns-export-20261123140509.json`. Every export gets its own name, so a new export does not replace an earlier one, and exports sort by age in the folder.

### What the file contains

The file is JSON, which any text editor can open. It holds only values you entered in the app:

- With **Zones**: every zone you added: its name, whether it is enabled and its default TTL, with each of its records: the name, whether it is enabled, and its values with their TTLs.
- With **Settings**: the values of the app settings, which are the number of answers kept in the cache, the extra caching time, how names are looked up, the lookup strategy, the maximum DNS lookup timeout, the DNSSEC validation mode, the switches for private, reserved and home network names, the switch of the rebinding protection, how long logs are kept, whether the app checks for updates, and the appearance (light, dark or system).
- Also with **Settings**: the upstream DNS servers in their order, each with its address, whether it is enabled, its timeout, whether it is asked again after a failure and its **Rebind protection** switch; the DNSSEC exceptions; the allowed domains of the rebinding protection; and the domains under **Always forward these domains**.
- With **Allow Lists**: every Allow List: its name, whether it is enabled, and its domains.
- The time of the export and the version of the file layout, so the app can recognise the file.

International names are written in their own script, such as `почта.рф`, and importing the file turns them back into the form DNS uses (punycode). You can also import a file that has them in punycode, such as `xn--80a1acny.xn--p1ai`. Version 1.12.0 and older cannot import a file with international names in their own script, unless they are only in Allow Lists.

### What is never saved to the file

No accounts, passwords or other private information are written to the file. In particular it never holds:

- Remote administration accounts, usernames or passwords, in any form.
- Whether remote administration is on, and which computers may use it.
- The query log, events, statistics or the cache of answers from upstream servers.
- The certificates and their keys.
- Whether Local mode is on, as the other computer may serve a whole network.
- The block lists. Add their files again on the other computer.

The file is not encrypted. It holds the names and addresses of your zones and of your upstream servers. The URL of a DoH server can contain your personal ID at that provider, as with NextDNS. So keep the file as you would any other file that describes your network.

### Importing

- Open **Settings**, go to **Export and import**, click **Import…** and choose an exported file.
- Zones whose names are new are added straight away with all their records.
- When zones of the same name already exist, the app tells you how many records of the file belong to them, lists those zones and asks whether to override them. **Yes** replaces the records of those zones with the records from the file. **No** keeps your zones exactly as they are.
- An Allow List in the file **replaces** your Allow List of the same name, without asking: its domains, and whether it is enabled, are then those of the file. Capital letters make no difference in the name. Your Allow Lists with other names stay as they are, and lists with new names are added.
- Settings in the file are saved as well. A new appearance is used the next time the app starts. A shorter log retention time in the file applies only to future logs; an import never deletes logs.
- The upstream servers, DNSSEC exceptions, allowed domains of the rebinding protection and always forwarded domains in the file **replace** yours, without asking. Those that are only in the app are removed. A file from an older version does not have them, and then yours stay. Your upstream servers also stay when the file has none.
- Import only files you trust. A file can send your lookups to other upstream servers and switch the rebinding protection off. Events records such changes.
- When the file has more than PRO allows, such as more than 10,000 records or 4 upstream servers, nothing is imported and the app says why.
- When the file is damaged or is not an export of Demand DNS, the app says it was unable to read and parse the file, and nothing changes.

### Importing a PRO file into the free version

The free version imports what it has room for and tells you what it left out. The file itself is not changed, so you can import it again when PRO is active.

- **Zones**: only the first zone in the file, which is the first by name. When you already have a zone with another name, your zone stays and the zone in the file is left out.
- **Records**: only the first 3 records of that zone, by name. Wildcard records are left out.
- **Upstream servers**: only the first one in the file, with its settings, also when it is switched off. It replaces your server. When it is an encrypted server that needs PRO, such as AdGuard, NextDNS or a server of your own, no server is imported and yours stays.
- **Left out completely**: Allow Lists, the allowed domains of the rebinding protection and the domains that are always forwarded.
- **Settings that need PRO** are changed to what the free version has: DNSSEC _Enforce_ to _Log only_, Recursive lookups to upstream servers, the lookup strategy to Sequential, and any longer extra caching time to 1 hour. The log retention time is left out, as the free version always keeps logs for 24 hours.
