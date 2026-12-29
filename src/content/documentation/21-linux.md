## Demand DNS on Linux

Demand DNS comes as a `.deb` package for Ubuntu 22.04 or later and systems based on it, for ARM64 and x86-64 computers. Install it in a terminal, with the name of the file you downloaded:

```
sudo apt install ./DemandDNS_<version>_amd64.deb
```

The DNS server works as soon as the app starts; nothing else needs to be set up. Some desktops, such as plain GNOME on Debian, show the tray icon only with an extension for AppIndicator icons.

### Which systems it runs on

- **Tested:** Ubuntu 24.04 with its standard desktop, on Intel/AMD and ARM computers.
- **Should work, but not tested:** Ubuntu 22.04 and later versions, other editions such as Kubuntu and Xubuntu, and systems based on Ubuntu 22.04 or later, such as Linux Mint 21 and later, Pop!\_OS and Zorin OS 17. Debian 12 and later should work too.
- **Not supported:** Fedora, Red Hat, openSUSE, Arch and other systems that do not use `.deb` packages.

### What the package changes on the computer

Linux keeps the ports below 1024 for the administrator. The package adds the file `/usr/lib/sysctl.d/50-demand-dns.conf`, which lets ordinary programs use the ports from 53 up. The app needs 53 for DNS, and 80 and 443 for remote administration. The setting is for the whole computer: every other program may use these ports too. Removing the package puts it back. The DNS settings of the computer are not changed.

### Next to the DNS service of the system

Ubuntu has a small DNS service of its own, `systemd-resolved`, on the address 127.0.0.53. Demand DNS leaves it alone. As port 53 can then not be opened for all addresses at once, the app opens it on each IPv4 address of the computer, and the **Dashboard** lists them. When the computer gets another address, the app follows within a few seconds.

### Using it as the DNS server of this computer

1. Open **Settings** > **Network** (or **Wi-Fi**) and click the gear next to the connection.
2. On the **IPv4** tab switch **Automatic** off next to DNS and enter `127.0.0.1`.
3. On the **IPv6** tab switch **Automatic** off next to DNS and leave the field empty. Click **Apply**, then switch the connection off and on.

Names then do not resolve while the app is not running. Switch **Automatic** on again before you remove the app.
