## Remote administration

Remote administration lets you look through the zones, upstream servers, cache settings, query log, events and statistics, and in PRO also change them, from another computer on your local network with a web browser. The web server for it only runs while **Remote admin service** is _Enabled_. While it is _Disabled_, which is the default, no web server is started and nothing listens on its port.

### Turning it on

1. Open **Remote admin** in the left navigation.
2. Under **Accounts** click **Add account** and choose a **username** (at least 6 letters or digits) and a **password** (at least 8 characters, with a lower case letter, an upper case letter and one of the characters . ! @ # \_ $).
3. Check **Access Control** (below), then switch **Remote admin service** to _Enabled_. It cannot be enabled before an account exists. Switching it off takes effect at once.

![The Remote admin page: the service switch, the addresses to open in a browser, the https switch with Export CA certificate, and the accounts](screenshot:remote_admin_setup)

### Accounts

The free version has one account; PRO has up to ten. Give everyone who manages this DNS server remotely an account of their own, so **Events** shows who made each change. Usernames ignore letter case when logging in (`Admin1` and `admin1` are the same account); passwords do not. Accounts can only be added, changed or deleted here in the app, never through the web interface.

- **Change password** sets a new password for one account. Anyone logged in with that account is logged out at once; other accounts are not affected.
- **Delete** removes an account and logs it out. Deleting the last account switches remote administration off, because it cannot run without one. Adding an account later does not switch it back on.
- After moving from PRO to the free version, every account is kept but only the oldest one can log in. The others are marked _Inactive_ and can log in again once PRO is active.

The page shows the addresses to open in the browser of the other computer, for example `http://192.168.1.10`, each with a button that copies it to the clipboard. The web server uses the standard web port 80, so the addresses have no port number. When port 80 cannot be used, because another program already has it or the app is not allowed to use it, the web server uses port 8998 instead without showing an error, notes it in **Events**, and the addresses end with `:8998`. The port is not a setting.

The remote service uses **http://**, which is not encrypted: anyone on your network who can watch the traffic can read the password. Use it only if you trust the computers and people on your local network. If you do not trust all of them, do not enable this feature. To encrypt the connection, see _Enable HTTPS_ below.

### Enable HTTPS

Below the notice about the unencrypted connection, the Remote admin page has the switch **Enable https:// protocol for remote admin server**. Switching it on encrypts the connection between the browser and this app, so passwords and zone data cannot be read by others on your network. The choice is saved. It is available in the free version and in PRO.

- **Its own certificate authority.** The app makes a certificate authority (CA) for itself the first time you switch https on, and keeps it, with its private key, in the app's data folder. The certificate is named `O=demanddns, OU=demanddns@` followed by the name of this computer, `CN=demanddns (DNS Server App)`, and is valid for 10 years. A name change of this computer does not change the certificate authority.
- **A certificate for this server.** The app signs a server certificate with its CA. It lists the name this server announces on the local network (for example `demanddns.local`), the IP address the Remote admin page shows, `localhost` and `127.0.0.1`, so https works whichever of them you open. It is valid for 365 days. Each time the web server starts with https the app checks it, and keeps it only when the CA signed it, it is not about to end (a certificate is replaced 30 days before it ends) and the name and address have not changed. Otherwise it makes a new one. A new address or a new name for this server therefore needs no action from you.
- **Ports.** https uses the standard port 443 and, when 443 cannot be used, 8943. The addresses on the page then end with `:8943`. The plain http port (80, or 8998) keeps running and sends everybody to the same page over https, so old bookmarks still work. The ports are not settings.
- **When https cannot start** (for example because both ports are used by other programs), a window says _Unable to start secure https server_ and shows the root cause. The copy button next to it copies the error, so you can send it to the developer. The switch goes back to _Disabled_ and the web server keeps serving plain http. The error is also written to **Events**.
- **When the app starts** with https on and neither port can be used, the app does not fall back to unencrypted http. It switches **Remote admin service** to _Disabled_ and notes it in **Events**. When you switch the service on again, the page shows the reason.

### Trusting the certificate authority on another computer

A browser only accepts the certificate of this server when it trusts the CA that signed it. Once the CA has been made, **Export CA certificate** appears under the switch. Click it, choose a folder in the window that opens, and the app saves a copy there as `demanddnsCA.pem`. Only the certificate is exported; the private key never leaves this computer. Copy the file to each computer that opens the web interface and import it there once, as described below. The CA stays valid after you switch https off and on again, so computers that already trust it keep doing so.

**macOS.** After copying `demanddnsCA.pem` to a folder on the Mac:

1. **Step 1: import the certificate.** Double-click `demanddnsCA.pem` in Finder. Keychain Access opens and asks which keychain to use. Choose **System** (recommended, so all system services and browsers trust it; it needs your administrator password) or **login** (trusted for your own user account only), then click **Add**.
2. **Step 2: mark it as trusted (required).** macOS imports a new CA as untrusted (a red X). In Keychain Access select the keychain you chose in the sidebar and the **Certificates** category, then double-click the certificate named _demanddns (DNS Server App)_. Expand **Trust** and change _When using this certificate_ from _Use System Defaults_ to **Always Trust**. Close the window and enter your password or use Touch ID to save it. The red X becomes a blue +.

Or do both in Terminal:

```
sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain /full/path/to/demanddnsCA.pem
```

**Windows.** After copying `demanddnsCA.pem` to a folder on the PC:

1. Double-click the file, click **Install Certificate…**, choose **Local Machine** (all users; needs administrator rights) or **Current User**, and click **Next**.
2. Choose **Place all certificates in the following store**, click **Browse…**, select **Trusted Root Certification Authorities** and finish the wizard. Confirm the security warning with **Yes**.

Or in an administrator Command Prompt or PowerShell:

```
certutil -addstore -f Root C:\full\path\to\demanddnsCA.pem
```

Close and reopen the browser afterwards. Safari, Chrome and Edge use the system's list of trusted certificate authorities. Firefox keeps its own list: import the file in Settings, Privacy & Security, View Certificates, Authorities, Import, or let Firefox use the system list (`security.enterprise_roots.enabled`).

Anyone who has the private key of a certificate authority that your computer trusts can impersonate websites to that computer. The key of this app's CA stays in the data folder of this computer, readable only by your user account. Import the CA only on computers you control, and never import a CA file you did not export yourself.

### Access Control

Choose which computers may connect. Computers on the Internet can never connect.

- **Same subnet** (recommended): computers on the same local network subnet as this computer, as the page shows it, for example 192.168.2.0 with subnet mask 255.255.255.0.
- **Any private IP address**: any computer with a private address (10.x.x.x, 172.16-31.x.x, 192.168.x.x, or an IPv6 fd00:: address).
- **Custom subnet**: enter an IP address and subnet mask yourself. The whole network must be private, and the mask must be a valid subnet mask.
- **Only specific IPs**: up to 5 private IP addresses. Use _Add another IP_ for more inputs.

Every address is checked when you save; a public address is refused. This computer itself can always connect.

### When the web server starts and stops

- **Switching on** starts the web server. While it starts, the box on the Remote admin page shows a spinner and "Starting web server". When it is running the box lists the addresses it can be reached at.
- **If it cannot start**, because another program uses both port 80 and port 8998, the box turns light red and says so, **Events** has the entry, and the switch goes back to _Disabled_. Close the other program and switch it on again.
- **Switching off** stops the web server at once and logs everybody out. The box then says "Remote admin service is not running".
- **Your choice is remembered.** When the app starts with the service _Enabled_, it starts the web server. If that fails, the app still starts as usual: the reason is shown in the box when you open the Remote admin page, and the switch stays _Enabled_, so the next start tries again. Switch it off and on to try again at once.
- **Restart** in the menu bar restarts the web server too, but only if the service is _Enabled_.

### Reaching the server by name

While **Remote admin service** is _Enabled_, this server also announces itself on the local network (mDNS, also known as Bonjour) as **demanddns.local**. On another computer type `http://demanddns.local` in a web browser (add `:8998` when the web server uses the alternative port), and you do not need to know the IP address of this computer, which the router may change. The login page shows the IP address to use as the DNS server, and the addresses of the web interface by name and by IP address.

- When the app starts it asks the network whether another computer already uses the name. If one does, switching the service on opens a dialog: enter another name (only letters, numbers and hyphens, starting with a letter, without `.local`), or **Skip** to use the IP address only. The service starts after you choose.
- The name and a skipped choice are remembered until the app quits and are not saved, so the next start asks again.
- The name is announced only on network connections that have a private address, and only while the web server runs: switching the service off stops it.
- If the name service cannot start, for example because another program uses its port (5353), the app continues without the name, the reason is written to **Events**, and the IP address still works.

### Using the web interface

On the other computer open the address shown on the **Remote admin** page in a web browser and log in with your account. The web interface looks like the app, with a light/dark toggle, and has seven views: **Zones** (zones and their records), **Upstream DNS** (the upstream servers, including _Test_), **Logs** (the query log with the same filters, sorting and _Clear log_ as in the app), **Events** (the same list of events, with its level filter and sorting, but without the IP and MAC addresses of remote administrators, which only the app shows), **Documentation** (this documentation, the same as in the app), **Statistics** (the same charts and figures as in the app) and **Settings** (the **Caching** box with _Clear cache_, and the color scheme). The color scheme chosen there applies to that browser only. The PRO limits apply here too, and you see the same messages when you reach one.

![The login page of the remote administration web interface, with the addresses of the DNS server](screenshot:remote_web_based_admin_login)

![The Zones page in a browser through remote administration](screenshot:remote_admin_functionality)

In the free version the web interface is **read-only**, and every page says so: "Web admin is in read-only mode in Free app". You can look through the zones and their records, the upstream servers and the cache settings, but their fields cannot be edited and the _Add_, _Save_, _Delete_, _Clear cache_ and on/off buttons are disabled. **Logs**, **Events** and **Statistics** work as in PRO, because they change nothing, except that _Clear log_ is disabled. A saved upstream server can still be tested. The server refuses changes made in any other way too. In PRO the web interface can change everything the app can.

### Logging in and what is recorded

The web server asks for a username and password and then keeps the user logged in with a cookie that scripts cannot read. A login only works from the computer it was made on, ends after 30 minutes without use (or 12 hours at most), and ends at once when its account's password changes, its account is deleted, or the service is switched off. Five wrong passwords in a row from one computer lock that computer out for 15 minutes, whichever usernames were tried.

Every login and every change made remotely (zones, records, upstream servers, cache settings, clearing the query log or the DNS cache) is written to **Events** as a _Remote admin_ event that names the account, what was done and the IP address and hardware (MAC) address of the computer it came from. The MAC address is only known for computers on the same subnet. In PRO remote users can manage zones, upstream servers and the cache settings and read the query log, the events and the statistics; in the free version they can only read.

![Events: starts, stops, errors, configuration changes and every remote administration login](screenshot:events_view)

Remote administration is part of the free version, where it is read-only. In PRO it follows the same limits on zones and records as the app.
