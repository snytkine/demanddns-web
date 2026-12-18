## Free and PRO

|                                | Free                         | PRO                                        |
| ------------------------------ | ---------------------------- | ------------------------------------------ |
| Zones                          | 1                            | No fixed limit                             |
| Records                        | 3                            | 10,000                                     |
| Own records kept in memory     | All 3 records                | 100 most recently used                     |
| Wildcard records               | No                           | Yes                                        |
| Forwarding and caching         | Yes                          | Yes                                        |
| Upstream DNS servers           | 1, of any type               | Up to 4, mixing DNS, DoH and DoT           |
| DoH and DoT providers          | Cloudflare, Google and Quad9 | Also AdGuard, NextDNS and your own servers |
| DNS block lists                | No                           | Up to 4 lists                              |
| DNSSEC validation              | Off or Log only              | Off, Log only or Enforce                   |
| Remote administration accounts | 1                            | Up to 10                                   |
| Remote admin                   | Read-only                    | Full read and write                        |

Moving from PRO to Free deletes no zones or records: the first 3 records of the first zone are served and everything else is forwarded until PRO is active again. Upstream servers are different: the free version keeps only the first one in the list and removes the others, and the Events page records each removal. Remote administration accounts are all kept, but only the oldest one can log in until PRO is active again. Block lists are kept too, but they are not used until PRO is active again. A saved DNSSEC _Enforce_ setting is kept but acts as Log only, and Events records this, until PRO is active again.
