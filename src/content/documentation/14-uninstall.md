## Uninstalling

Click **Uninstall** at the bottom of **Settings** to remove Demand DNS and everything it saved: zones and records, upstream servers, block lists, Allow Lists, settings, certificates, logs, events and statistics. Uninstalling cannot be undone. To keep your zones, settings and Allow Lists, click **Export zones and settings first** in the confirmation: it opens the export dialog, then returns to the confirmation (see [Export and import](/documentation/export)).

### Before you uninstall

- If this computer uses Demand DNS as its DNS server, for example at 127.0.0.1, change its DNS settings back first. Otherwise names stop resolving once the app is gone.
- If your router hands out the address of this computer as the DNS server (in its DHCP settings), change the router first. Other devices on the network would otherwise lose DNS, and with it the web.
- Outside **Local mode** other devices may be using this server; the confirmation warns about it.

### What happens

The DNS server and the web server of remote administration stop taking new requests at once. Requests already being answered get up to 5 seconds to finish, then their connections are closed. The app quits, and its icon leaves the menu bar or the notification area. A moment later its data folders are deleted.

- **macOS:** the Demand DNS app is moved to the Trash, so you can still put it back; empty the Trash to remove it for good. Its folders in Application Support, Caches, WebKit, HTTPStorages, Preferences and Saved Application State in your Library are deleted. An app still opened from the disk image stays there: eject the disk image and delete it yourself.
- **Windows:** the uninstaller of Demand DNS runs without asking, which also removes the shortcuts and the entry in Installed apps, and the app's folders in AppData are deleted.
- **Linux:** the system asks for the password of an administrator and removes the package, with the setting it made for the ports. If you cancel, nothing is removed and the app goes on running. Then the app's folders in `.local/share`, `.config` and `.cache` in your home folder are deleted. You can also run `sudo apt purge demand-dns` in a terminal, which leaves those folders.

A certificate authority you trusted on this or other devices stays trusted until you remove it there; the app cannot reach those devices.
