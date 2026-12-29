## Local mode

> This feature is available since version 1.7.0

In **Local mode** the DNS server answers only this computer. You keep everything the app does, your own zones, the cache, block lists and DNSSEC, but no other device can use the server or even reach it. Use it when you travel and join other Wi-Fi networks, or whenever you do not want to offer DNS to the network you are on. Local mode is part of the free and the PRO version.

### Switch it on or off

- On the **Dashboard**, use the **Local mode** switch at the right of _DNS Server IP address_.
- In the menu of the menu bar icon (the tray icon on Windows and Linux), point to **Local mode ON** or **Local mode OFF** and choose **Local mode**. It has a check mark while Local mode is on.

The choice is kept when the app quits. Local mode cannot be switched from the remote administration web interface: switching it on ends remote administration, so it could not be switched off from there again.

### What changes

- The DNS server answers only queries from this computer itself, sent to **127.0.0.1** or **::1** on port 53. Queries from other devices get no answer. On Windows and Linux the server listens on those two addresses only. macOS lets an app use port 53 without administrator rights only on every address at once, so there the port stays open on all addresses and the server ignores what other devices send to it. The Dashboard shows 127.0.0.1 as the DNS Server IP address and says _DNS Server is running in Local mode_.
- Remote administration stops: its web server and the name it announces on the network (demanddns.local). It cannot be switched on while Local mode is on. When remote administration was switched on before, it starts again when you switch Local mode off.
- Other computers and phones that used this server stop getting answers from it.
- The computer sleeps as usual. Outside Local mode it is kept awake while it serves the network, since other devices depend on it (see _Using it from other devices_).

### Use it on this computer

Enter 127.0.0.1 as the DNS server of this computer:

- **macOS:** System Settings → Network → choose the connection (for example Wi-Fi) → Details → DNS. Click _+_ under DNS Servers, enter 127.0.0.1, remove any other entry and click OK. The setting of the Wi-Fi connection applies to every Wi-Fi network you join.
- **Windows:** Settings → Network & internet → choose the connection → Hardware properties (or Wi-Fi properties) → DNS server assignment → Edit. Choose _Manual_, switch on IPv4 and enter 127.0.0.1 as the preferred DNS server.
- **Linux:** Settings → Network (or Wi-Fi) → the gear next to the connection. On the IPv4 tab switch _Automatic_ off next to DNS and enter 127.0.0.1. On the IPv6 tab switch _Automatic_ off next to DNS and leave the field empty. Click Apply, then switch the connection off and on. See [Demand DNS on Linux](/documentation/linux).

Switch Local mode on before you set the address, and set the address back to automatic before you uninstall the app or quit it for good: while this computer asks 127.0.0.1 and nothing answers there, no name can be looked up.

### Moving between networks

The address stays 127.0.0.1 on every network, so nothing needs to change when you join another one. The app notices within a few seconds when the network changes, also after the computer wakes from sleep on another network. Queries still waiting for an answer from an upstream server were sent over the old network; they are sent again over the new one, so programs get their answer instead of waiting for a time-out. Each change is noted in **Events**.

### Hotel and airport Wi-Fi

Some networks show a sign-in page before they let you on the internet, and some only allow their own DNS server. If the sign-in page does not open, or no site loads, set the DNS server of this computer back to automatic, sign in, and then set 127.0.0.1 again. An upstream server that uses DNS over HTTPS (port 443) is often let through where plain DNS is not; see _Upstream servers and caching_.
