## Using it from other devices

The server listens on port 53 on every network address of this computer, over UDP and TCP, IPv4 and IPv6, unless it runs in _Local mode_, which serves only this computer. Other computers and phones on the same network segment can use it for your own zones, for cached and faster lookups, and for more privacy. The **Dashboard** shows this computer's address under _DNS Server IP address_; use the copy button next to it.

### Set it on another device

- **macOS:** System Settings → Network → choose the connection → Details → DNS. Click _+_ under DNS Servers, enter the address and click OK.
- **Windows:** Settings → Network & internet → choose the connection → Hardware properties (or Wi-Fi properties) → DNS server assignment → Edit. Choose _Manual_, switch on IPv4 and enter the address as the preferred DNS server.
- **Linux:** in the network settings of the connection, switch automatic DNS off and enter the address, or run `nmcli connection modify <connection> ipv4.dns <address>`.
- **iPhone and iPad:** Settings → Wi-Fi → the _i_ next to the network → Configure DNS → Manual, then add the address.
- **Android:** the Wi-Fi network's settings → IP settings: Static, then enter the address as DNS 1.
- **The whole network:** enter the address as the DNS server in your router's DHCP settings. Every device that joins the network then uses it. If your network has IPv6, set the IPv6 address in the router too, or devices may use another IPv6 DNS server: see **IPv6 support**.

### When a second DNS server is required

Some devices ask for two DNS servers. You can enter this address twice, or enter it as the first server and your Internet provider's DNS server as the second. Then, when this computer is off or the server is paused or stopped, the devices still resolve names through the second server. If you do not know your provider's DNS server, use a public one such as `1.1.1.1` or `8.8.8.8`. Note that a device may also use the second server while this one is running, and it does not know your own zones.

### Sleep

> This feature is available since version 1.7.0

While the server serves the network, this computer does not go to sleep on its own: a sleeping computer cannot answer the devices that use it. The display still turns off as set in your energy settings. The computer still sleeps when you choose Sleep, when you close the lid of a laptop (unless it is connected to power and an external display), and when its battery is almost empty; devices that use it then get no answers until it wakes. In _Local mode_, and while the server is not running, the computer sleeps as usual. **Events** notes when the computer starts and stops being kept awake. On macOS, `pmset -g assertions` in Terminal lists it as _Demand DNS is serving DNS to devices on the network_. On Linux `gnome-session-inhibit --list` does so in GNOME, and `systemd-inhibit --list` elsewhere.

### Check that it works

Check it from a terminal with `dig @<this computer's address> chat.mymeeting.com` or `nslookup chat.mymeeting.com <address>`.

The address can change when the router hands out a new lease. Reserve it for this computer in the router's DHCP settings so devices keep finding the server.

On Windows the first start asks whether the app may accept connections; allow it on private networks.
