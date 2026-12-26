## Free and PRO

| Feature                        | Free                                       | PRO                                                  |
| ------------------------------ | ------------------------------------------ | ---------------------------------------------------- |
| Zones                          | 1                                          | No fixed limit                                       |
| Records                        | 3                                          | 10,000                                               |
| Own records kept in memory     | All 3 records                              | 100 most recently used                               |
| Wildcard records               | No                                         | Yes                                                  |
| Forwarding and caching         | Yes                                        | Yes                                                  |
| Upstream DNS servers           | 1, of any type                             | Up to 4, mixing DNS, DoH, DoT and DoQ                |
| Lookup strategy                | Sequential                                 | Sequential, Parallel or Round robin                  |
| Encrypted DNS providers        | Cloudflare, Google and Quad9               | Also AdGuard, NextDNS and your own servers           |
| DNS block lists                | No                                         | Up to 4 lists                                        |
| Allow Lists                    | No                                         | Up to 10 lists of 1,000 domains each                 |
| DNSSEC validation              | Off or Log only                            | Off, Log only or Enforce                             |
| Rebinding protection           | On or off, for all or each upstream server | Also up to 500 allowed domains                       |
| Recursive lookups              | No                                         | Yes, and up to 100 domains that are always forwarded |
| Log retention time             | 24 hours                                   | Up to 30 days: 8, 24 or 48 hours, 7, 14 or 30 days   |
| Logs age in the log viewer     | Up to 24 hours                             | Up to 30 days                                        |
| Remote administration accounts | 1                                          | Up to 10                                             |
| Remote admin                   | Read-only                                  | Full read and write                                  |

Moving from PRO to Free deletes no zones or records: the first 3 records of the first zone are served and everything else is forwarded until PRO is active again. Upstream servers are different: the free version keeps only the first one in the list and removes the others, and the Events page records each removal. Remote administration accounts are all kept, but only the oldest one can log in until PRO is active again. Block lists and Allow Lists are kept too, but they are not used until PRO is active again. A saved DNSSEC _Enforce_ setting is kept but acts as Log only, and Events records this, until PRO is active again. The choice of Recursive lookups, the list of forwarded domains and the lookup strategy are kept in the same way, and names go to the one upstream server until then. The allowed domains of the rebinding protection are kept but not applied, so those names are blocked again until PRO is active.

Logs are not kept after a move from PRO to Free: the free version deletes logs older than 24 hours within the hour, and they do not come back with PRO. The chosen log retention time itself is kept and applies again when PRO is active.

A file exported from PRO can be imported into the free version, which takes the first zone and the first upstream server from it. See the topic **Export and import**.
