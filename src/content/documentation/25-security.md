## Security

Do not make port 53 of this computer reachable from the Internet. The server answers anyone who can reach it, and an open DNS server can be abused to attack others.

The remote administration web server (port 80, or 8998 when 80 cannot be used; with https on, port 443, or 8943 when 443 cannot be used) does not run at all until you add an account and switch on **Remote admin**. Even then it only talks to the computers you allow, and never to the Internet. See _Remote administration_ for the details. Do not enable it on a network you do not trust.

Rebinding protection keeps websites from reaching devices in your network through DNS. Leave it on unless a service you trust needs it off. See **Rebinding protection**.
