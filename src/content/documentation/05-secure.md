## Encrypted DNS (DoH and DoT)

Standard DNS sends every question and answer as plain text. Anyone between this computer and the upstream server, such as the operator of a public Wi-Fi network or your Internet provider, can read which names you look up and can even change the answers. DNS over HTTPS (DoH) and DNS over TLS (DoT) encrypt the conversation with the upstream server.

### How they protect you

- **Privacy:** the names you look up are encrypted on the way to the upstream server, so others on the network cannot read them.
- **Integrity:** answers cannot be changed on the way back, so nobody in between can send you to a fake website by forging an answer.
- **Authenticity:** the server's certificate is checked against its name, the same way a browser checks a website, so you know you are talking to the server you chose.

### DoH or DoT?

**DNS over HTTPS** (RFC 8484) sends DNS messages as HTTPS requests to a URL such as `https://dns.google/dns-query`, normally on port 443. It looks like any other web traffic, so it works on networks that block other ports. **DNS over TLS** (RFC 7858) wraps DNS in TLS on its own port, normally 853, and the server is named by its host name, such as `dns.google`. Both protect your queries equally well; use whichever your provider offers or your network allows.

### What they do not do

- The upstream provider still sees every name you look up. Choose a provider whose privacy policy you trust.
- Only the connection from this app to the upstream server is encrypted. Devices on your network still ask this app with standard DNS, and the websites you then visit can still be seen by their address.

### Adding an encrypted server

On the **Upstream DNS** page click **Add server** and choose _DNS over HTTPS_ or _DNS over TLS_, then pick a **Provider** from the list. The free version offers Cloudflare, Google and Quad9; PRO adds AdGuard and NextDNS. The app fills in the provider's URL or host name, its IP address and the standard port (443 for DoH, 853 for DoT) for you.

![The Add upstream server window: choose Standard DNS, DNS over HTTPS or DNS over TLS, then a provider](screenshot:upstream_dns_server_configuration)

In PRO you can also choose **Custom server** to use any other DoH or DoT server. It starts with the details of the provider chosen before, so a small change needs little typing. For DoH enter the URL, which must start with `https://`; for DoT enter only the host name, without `tls://` or `https://`. Also enter the **Server IP**, the IP address the server's name stands for. The app connects to that address directly, so reaching your upstream server never depends on another DNS lookup, which could otherwise end up asking this app itself. The certificate is still checked against the server's name. A custom server kept after switching from PRO to the free version keeps working, but changing it means choosing one of the free providers. Click _Test_ to check that the server answers.

![Custom server in PRO: the URL of the DoH server, its IP address and its port](screenshot:adding_custom_doh_server)

For every answer the upstream server gave, **Logs** show which kind of server answered in the **Resolver** column (DNS, DoH or DoT). Answers from the cache (Cache and Cache+) and from your own zones leave it empty, as no upstream server was asked. In PRO, where kinds can be mixed, the log can be sorted and filtered by it.

### Popular public resolvers

For information only: these well-known public resolvers support encrypted DNS. Search the Internet for other secure DNS servers that support DoH or DoT, and check a provider's own page for its current addresses.

| Provider                                                                             | DoH URL                                   | DoT host name                                    | Server IP                       |
| ------------------------------------------------------------------------------------ | ----------------------------------------- | ------------------------------------------------ | ------------------------------- |
| Cloudflare: speed and privacy                                                        | `https://cloudflare-dns.com/dns-query`    | `one.one.one.one`                                | 1.1.1.1                         |
| Google Public DNS: global stability and performance                                  | `https://dns.google/dns-query`            | `dns.google`                                     | 8.8.8.8                         |
| Quad9: blocks known malicious, phishing and malware domains                          | `https://dns.quad9.net/dns-query`         | `dns.quad9.net`, or `dns10.quad9.net` unfiltered | 9.9.9.9, or 9.9.9.10 unfiltered |
| AdGuard DNS: blocks ads, trackers and phishing; family and unfiltered versions exist | Several, depending on the filtering level | `dns.adguard-dns.com`                            | 94.140.14.14                    |
