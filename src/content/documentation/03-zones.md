## Zones and records

A **zone** is a domain you answer for. A **record** is one name inside it with all of its values, for example two IPv4 addresses and one IPv6 address. Supported types are A, AAAA, CNAME, MX, TXT, NS, SRV, PTR, CAA and HTTPS.

- A record name can be typed relative to its zone: in `example.com`, `www` means `www.example.com`, `@` means `example.com` itself and `*` means `*.example.com`. A full name ending in the zone is kept as it is, and a name ending in a dot is taken as complete.
- Names can be typed in any language and alphabet, such as `bücher.example`, `почта.рф` or `例え.テスト`. DNS itself knows only the letters a to z, so the app stores and answers such a name in the form DNS uses, which begins with `xn--`. It shows both, for example `bücher.example (xn--bcher-kva.example)`, because letters of different alphabets can look the same. The Logs and the most requested names in Statistics show only the name in its own alphabet; rest the pointer on it to see the `xn--` form. You can type either form.
- A name in your zone that has no record is **not** answered as missing: it is forwarded to the upstream servers, so the public parts of a domain keep working.
- A name that has a record but no value of the asked type, for example an IPv6 lookup for a host with only an IPv4 address, gets an empty answer.
- A record holds up to 6 values of each type, for example six IPv4 addresses and six IPv6 addresses. CNAME and PTR take a single value.
- Adding a record for a name that already has one adds the new values to it, for example an MX or HTTPS value next to an address.
- A CNAME must be the only value of its record. Aliases to names in your zones are followed; aliases to other names are resolved through the upstream servers. To add a CNAME to a name that has other values, delete those values first; to add other values to a name with a CNAME, delete the CNAME first. DNS does not allow a CNAME on the zone name itself (`@`): the app answers it, but warns you, because other DNS software may not accept it.
- An **HTTPS** value tells browsers how to reach a site before they connect, for example that it speaks HTTP/3. Its priority is a number from 1 to 10; a lower number is tried first when a name has several HTTPS values. A target of `.` means the record's own name, so the record must also hold an A or AAAA value. Another target, such as a CDN host name, is looked up there.
- For a site on a port other than 443, give the HTTPS value that port. It is then answered for `_8443._https.www.example.com` instead of `www.example.com`, and a target of `.` is answered as `www.example.com`, whose addresses the record holds. A wildcard record cannot hold such a value.
- A **wildcard** record `*.example.com` (PRO) answers every name below the zone that has no record of its own, at any depth.
- Disabling a zone or record makes its names go to the upstream servers instead. Nothing is deleted.
- Zones can be saved to a file and imported again, here or on another computer. See the topic **Export and import**.

Changes take effect immediately; there is nothing to reload.

![The Own Zones page lists your zones with the number of records, the default TTL and a switch to enable or disable each](screenshot:own_zones)

![Click a zone to see its records, with their values and TTLs, and to add, edit, disable or delete them](screenshot:own_zone_records)

![Add record: type a name, choose the type of the first value and enter its address and TTL](screenshot:adding_zone_record)
