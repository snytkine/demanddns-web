## Certificate Management

The secure **https://** protocol needs an SSL certificate. **Settings** > **Certificate Management** is where you choose it, where the certificate authority of the app is exported for other computers, and where the certificate is replaced or deleted. Remote administration uses the certificate when its https:// protocol is switched on. Certificate Management is part of the free version and of PRO. It is only in the app itself: the web interface of remote administration does not show it.

There are two ways to get the SSL certificate:

- **Use App's Certificate Authority**: the app makes its own certificate authority (CA) and uses it to sign a certificate for the name and the address of this computer, and keeps that certificate up to date. The computers that open the web interface must trust the app's CA.
- **Upload your own SSL certificate and key**: use a certificate you already have, for example from your company's CA, which the computers on your network already trust.

The card says whether the SSL certificate is _Generated_, _Uploaded_ or _None_. When there is one it shows whose it is, its subject and issuer, the names it holds and the day it is valid until, and only the buttons that apply. The **Remote admin** page shows the same facts next to the https:// switch.

### Generating the SSL certificate

Click **Use App's Certificate Authority**. The app makes:

- **Its own certificate authority (CA)**, the first time only. The app keeps it, with its private key, in the app's data folder. The certificate is named `O=demanddns, OU=demanddns@` followed by the name of this computer, `CN=demanddns (DNS Server App)`, and is valid for 10 years. A name change of this computer does not change the certificate authority.
- **A certificate for this server**, signed by the CA. It lists the name this server announces on the local network (for example `demanddns.local`), the IP address the Remote admin page shows, `localhost` and `127.0.0.1`, so https works whichever of them you open. It is valid for 365 days.

When there was no certificate before and remote administration is running, generating switches https on, so the web interface does not stay on plain http unnoticed. Otherwise switch it on on the **Remote admin** page. Each certificate made is written to **Events**. When the certificates cannot be made, a window says _The SSL certificate could not be generated_ and shows the root cause, with a button that copies the error. Nothing is changed.

### Uploading your own SSL certificate and key

Click **Upload your own SSL certificate and key**. In the form, click **Choose file…** and pick the file in the window that opens. The form says what the file holds and asks only for what is still missing. These files are accepted:

- **One PEM file with the certificate and its private key**. No key file is asked for.
- **A certificate file and a separate key file**: the certificate as `.pem`, `.crt` or `.cer` (PEM or DER), and the key as `.pem` or `.key`.
- **A `.p12` or `.pfx` file**, as exported by Keychain Access on macOS or the certificate manager of Windows, which holds the certificate and the key together.

Certificates of the chain that follow the server certificate in the file (intermediate CAs) are kept and served with it, in their order. RSA and ECDSA keys are accepted, in PKCS#8 (`BEGIN PRIVATE KEY`), RSA (`BEGIN RSA PRIVATE KEY`) and EC (`BEGIN EC PRIVATE KEY`) form. A key encrypted the old OpenSSL way (a `Proc-Type: 4,ENCRYPTED` line) is not accepted: convert it first with `openssl pkcs8 -topk8 -in key.pem -out key-pkcs8.pem`.

**Passwords.** When the key is protected by a password (`BEGIN ENCRYPTED PRIVATE KEY`) or the `.p12` file has one, the form shows a **Password** field. The password is asked for once, when you upload: the app uses it to open the file, keeps the private key without it in its data folder, readable only by your user account, and never saves the password. A wrong password is shown at the field and nothing is saved.

The app checks the files before it uses them, and refuses them with the reason when the file cannot be read or holds no certificate, key or `.p12` content, when the key does not belong to the certificate, when the certificate has expired or is not valid yet, or when it is not meant for servers (its key usage does not allow TLS server authentication). Nothing is changed then.

A certificate that does not hold the `.local` name or the IP address the Remote admin page shows is accepted, with a warning: browsers that open the web interface by that name or address show a name mismatch.

The app copies the certificate and the key into its data folder; your own files are never changed or deleted. While https is on, the secure web server starts again with the new certificate. When there was no certificate before and remote administration is running, the upload switches https on. A certificate that replaces another while you have switched https off leaves it off. When the secure server cannot start, the window _Secure server could not be started_ shows the root cause, and https is off. The upload is written to **Events**.

Renewing an uploaded certificate, and making sure it holds the names and addresses this computer is reached by, is up to you: the app never renews or replaces it. It writes a warning to **Events** 30 days before the certificate ends, again 7 days before, and when it has ended, and when the `.local` name or the IP address of this computer changes to one the certificate does not hold. The **Dashboard** shows a note at the top while one of these applies.

### Replacing the SSL certificate

While a certificate is in use, **Replace SSL certificate** opens the same form, to upload a renewed certificate or another one. To go back from your own certificate to one of the app's CA, delete it and click **Use App's Certificate Authority**.

### Keeping the certificate up to date

Each time the web server starts with https the app checks the certificate, and keeps it only when the CA signed it, it is not about to end (a certificate is replaced 30 days before it ends) and the name and address of this server have not changed. Otherwise it makes a new one, signed by the same CA. A new address or a new name for this server therefore needs no action from you. The app never makes a certificate on its own once it has been deleted: generate a new one in Certificate Management. This applies only to certificates of the app's CA: an uploaded certificate is used as it is.

### Trusting the certificate authority on another computer

A browser only accepts the certificate of this server when it trusts the CA that signed it. Once the CA has been made, **Export CA certificate** appears in **Certificate Management**, except while an SSL certificate you uploaded is in use: then the computers must trust the CA that signed your certificate instead, which you get from whoever issued it. Click it, choose a folder in the window that opens, and the app saves a copy there as `demanddnsCA.pem`. Only the certificate is exported; the private key never leaves this computer. Copy the file to each computer that opens the web interface and import it there once, as described below. The CA stays valid when you switch https off and on again, or delete the SSL certificate and generate a new one, so computers that already trust it keep doing so.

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

Quit the browser and open it again afterwards. Safari, Chrome and Edge use the system's list of trusted certificate authorities. Firefox keeps its own list: import the file in Settings, Privacy & Security, View Certificates, Authorities, Import, or let Firefox use the system list (`security.enterprise_roots.enabled`).

Anyone who has the private key of a certificate authority that your computer trusts can impersonate websites to that computer. The key of this app's CA stays in the data folder of this computer, readable only by your user account. Import the CA only on computers you control, and never import a CA file you did not export yourself.

### If the browser still says "Not secure"

A browser that was already open when you trusted the certificate may still show the page as _Not secure_ or not trusted. Chrome on macOS can do this while Safari already accepts the page. Quit the browser completely and open it again: on macOS press **⌘Q**, because closing the window leaves the browser running; on Windows close all of its windows. Then open the address again, starting with `https://`. It makes no difference which system Demand DNS runs on.

### Deleting the SSL certificate

While a certificate exists, **Delete SSL certificate** appears at the right of the other buttons. After you confirm, the app deletes the server certificate and its key and switches https off, so the web server of remote administration serves plain http again. For an uploaded certificate only the copies in the app's data folder are deleted, never your original files. https cannot be switched on again until you generate or upload a new certificate; while remote administration runs, doing so switches https on again by itself. The certificate authority is kept: the new certificate is signed by the same CA, so computers that already trust it need nothing new. The deletion is written to **Events**.
