## Certificate Management

The secure **https://** protocol needs an SSL certificate. **Settings** > **Certificate Management** is where the app makes it, where the certificate authority that signs it is exported for other computers, and where the certificate is deleted. Remote administration uses the certificate when its https:// protocol is switched on. Certificate Management is part of the free version and of PRO. It is only in the app itself: the web interface of remote administration does not show it.

The card says whether the SSL certificate is _Generated_ or _Not generated_, and shows only the buttons that apply.

### Generating the SSL certificate

Click **Generate SSL certificate**. The app makes:

- **Its own certificate authority (CA)**, the first time only. The app keeps it, with its private key, in the app's data folder. The certificate is named `O=demanddns, OU=demanddns@` followed by the name of this computer, `CN=demanddns (DNS Server App)`, and is valid for 10 years. A name change of this computer does not change the certificate authority.
- **A certificate for this server**, signed by the CA. It lists the name this server announces on the local network (for example `demanddns.local`), the IP address the Remote admin page shows, `localhost` and `127.0.0.1`, so https works whichever of them you open. It is valid for 365 days.

Generating does not switch https on: do that on the **Remote admin** page. Each certificate made is written to **Events**. When the certificates cannot be made, a window says _The SSL certificate could not be generated_ and shows the root cause, with a button that copies the error. Nothing is changed.

### Keeping the certificate up to date

Each time the web server starts with https the app checks the certificate, and keeps it only when the CA signed it, it is not about to end (a certificate is replaced 30 days before it ends) and the name and address of this server have not changed. Otherwise it makes a new one, signed by the same CA. A new address or a new name for this server therefore needs no action from you. The app never makes a certificate on its own once it has been deleted: generate a new one in Certificate Management.

### Trusting the certificate authority on another computer

A browser only accepts the certificate of this server when it trusts the CA that signed it. Once the CA has been made, **Export CA certificate** appears in **Certificate Management**. Click it, choose a folder in the window that opens, and the app saves a copy there as `demanddnsCA.pem`. Only the certificate is exported; the private key never leaves this computer. Copy the file to each computer that opens the web interface and import it there once, as described below. The CA stays valid when you switch https off and on again, or delete the SSL certificate and generate a new one, so computers that already trust it keep doing so.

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

### Deleting the SSL certificate

While a certificate exists, **Delete SSL certificate** appears at the right of **Export CA certificate**. After you confirm, the app deletes the server certificate and its key and switches https off, so the web server of remote administration serves plain http again. https cannot be switched on again until you generate a new certificate. The certificate authority is kept: the new certificate is signed by the same CA, so computers that already trust it need nothing new. The deletion is written to **Events**.
