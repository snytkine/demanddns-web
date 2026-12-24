## Export and import

**Export…** under **Export and import** in **Settings** saves your zones with their records, the app settings and your Allow Lists to a plain text file. Keep it as a backup, or import it into Demand DNS on another computer. **Import…** reads such a file back. Both are available in the desktop app only, not in the remote administration web interface.

### Exporting

1. Open **Settings**, go to **Export and import** near the bottom and click **Export…**.
2. **Zones**, **Settings** and **Allow Lists** are all switched on. Switch off what the file should not hold. **Allow Lists** is shown only when you have any.
3. Click **Export…** and choose where to save the file.

![The Export zones window: all zones and records are saved, and Include settings adds the app settings](screenshot:export_zones)

### Where the file is saved

The Save panel opens in your **Downloads** folder: `~/Downloads` on macOS, and the Downloads folder of your account on Windows, also when you moved it to another drive or to OneDrive. You can choose any other folder and change the name before saving. The file is saved exactly where you choose, and nowhere else. If you cancel, nothing is saved.

### File name

The suggested name is `demanddns-export-YYYYMMDDHHMMSS.json`, with the date and time of the export on this computer. For example, an export made on 23 November 2026 at 2:05:09 PM is named `demanddns-export-20261123140509.json`. Every export gets its own name, so a new export does not replace an earlier one, and exports sort by age in the folder.

### What the file contains

The file is JSON, which any text editor can open. It holds only values you entered in the app:

- With **Zones**: every zone you added: its name, whether it is enabled and its default TTL, with each of its records: the name, whether it is enabled, and its values with their TTLs.
- With **Settings**: the values of the app settings, which are the number of answers kept in the cache, the extra caching time, how names are looked up, the lookup strategy and the appearance (light, dark or system).
- With **Allow Lists**: every Allow List: its name, whether it is enabled, and its domains.
- The time of the export and the version of the file layout, so the app can recognise the file.

### What is never saved to the file

No accounts, passwords or other private information are written to the file. In particular it never holds:

- Remote administration accounts, usernames or passwords, in any form.
- Whether remote administration is on, and which computers may use it.
- The query log, events, statistics or the cache of answers from upstream servers.
- The switches and allowed domains of the rebinding protection.
- The upstream DNS servers, and the domains that are always forwarded to them.
- The block lists.

The file is not encrypted. It holds the names and addresses of your zones, so keep it as you would any other file that describes your network.

### Importing

- Open **Settings**, go to **Export and import**, click **Import…** and choose an exported file.
- Zones whose names are new are added straight away with all their records.
- When zones of the same name already exist, the app tells you how many records of the file belong to them, lists those zones and asks whether to override them. **Yes** replaces the records of those zones with the records from the file. **No** keeps your zones exactly as they are.
- An Allow List in the file **replaces** your Allow List of the same name, without asking: its domains, and whether it is enabled, are then those of the file. Capital letters make no difference in the name. Your Allow Lists with other names stay as they are, and lists with new names are added.
- Allow Lists are a PRO feature. The free version imports the rest of the file and tells you that it left the Allow Lists out.
- Settings in the file are saved as well. A new appearance is used the next time the app starts.
- The limits of your version apply. When the file has more zones, records or Allow Lists than your version allows, or wildcard records in the free version, nothing is imported and the app says why.
- When the file is damaged or is not an export of Demand DNS, the app says it was unable to read and parse the file, and nothing changes.
