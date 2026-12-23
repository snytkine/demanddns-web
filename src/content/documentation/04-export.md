## Export and import

**Export…** on the **Zones** page saves your zones and their records to a plain text file. Keep it as a backup, or import it into Demand DNS on another computer. **Import…** reads such a file back. Both are available in the desktop app only, not in the remote administration web interface.

### Exporting

1. Open **Zones** and click **Export…**.
2. Switch on **Include settings** if the file should also hold the app settings.
3. Click **Export…** and choose where to save the file.

![The Export zones window: all zones and records are saved, and Include settings adds the app settings](screenshot:export_zones)

### Where the file is saved

The Save panel opens in your **Downloads** folder: `~/Downloads` on macOS, and the Downloads folder of your account on Windows, also when you moved it to another drive or to OneDrive. You can choose any other folder and change the name before saving. The file is saved exactly where you choose, and nowhere else. If you cancel, nothing is saved.

### File name

The suggested name is `demanddns-export-YYYY-MM-DD.json`, with the date of the export on this computer, for example `demanddns-export-2026-11-23.json`. Exports sort by age in the folder. When you export twice on the same day, the Save panel asks before replacing the earlier file.

### What the file contains

The file is JSON, which any text editor can open. It holds only values you entered in the app:

- Every zone you added: its name, whether it is enabled and its default TTL, with each of its records: the name, whether it is enabled, and its values with their TTLs.
- With **Include settings**: the values of the app settings, which are the number of answers kept in the cache, the extra caching time, how names are looked up, the lookup strategy and the appearance (light, dark or system).
- The time of the export and the version of the file layout, so the app can recognise the file.

### What is never saved to the file

No accounts, passwords or other private information are written to the file. In particular it never holds:

- Remote administration accounts, usernames or passwords, in any form.
- Whether remote administration is on, and which computers may use it.
- The query log, events, statistics or the cache of answers from upstream servers.
- The switches and allowed domains of the rebinding protection.
- The upstream DNS servers, and the domains that are always forwarded to them.

The file is not encrypted. It holds the names and addresses of your zones, so keep it as you would any other file that describes your network.

### Importing

- Open **Zones**, click **Import…** and choose an exported file.
- Zones whose names are new are added straight away with all their records.
- When zones of the same name already exist, the app tells you how many records of the file belong to them, lists those zones and asks whether to override them. **Yes** replaces the records of those zones with the records from the file. **No** keeps your zones exactly as they are.
- Settings in the file are saved as well. A new appearance is used the next time the app starts.
- The limits of your version apply. When the file has more zones or records than your version allows, or wildcard records in the free version, nothing is imported and the app says why.
- When the file is damaged or is not an export of Demand DNS, the app says it was unable to read and parse the file, and nothing changes.
