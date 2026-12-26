## Getting started

Demand DNS is a DNS server that runs on this computer. It answers for the names you define in your own zones and forwards every other name to the upstream DNS servers, remembering the answers so repeated lookups are fast.

1. Open **Own Zones** and add a zone, for example `mymeeting.com`. You can also enter an address for `mymeeting.com` itself, and the app adds that record (the @ record) for you.
2. Add a record inside it, for example `chat.mymeeting.com` with the address of your server.
3. Point a device at this computer as its DNS server (see _Using it from other devices_) and look the name up.

The server starts with the app and keeps running when the window is closed. Use the menu bar icon to open the window again, pause the server or quit.

To report a bug or ask for a new feature, open **Support**: in the sidebar, in the menu of the menu bar or tray icon, or in the Help menu. Its **Create Issue on GitHub** button opens the GitHub issues of Demand DNS in your web browser.

![The Dashboard shows whether the DNS server is running, the address to give to other devices and the traffic of the last hour](screenshot:dashboard)

![The menu bar menu opens the views and pauses, restarts or quits the server](screenshot:menubar_menu)
