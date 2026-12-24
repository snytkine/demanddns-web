## Pause and restart

**Pause** and **Restart** are on the **Dashboard** and in the menu bar menu. Each pause, resume, stop and start of the DNS server is noted in **Events**, together with errors and configuration changes.

### Pause

**Pause** stops answering from your own zones and stops blocking names with block lists. Every query, including names in your zones, then goes to the upstream servers, or is looked up recursively in Recursive mode. **Resume** switches your zones and block lists back on. Both take effect at once and empty the DNS cache, because answers cached before the change may be wrong after it.

### What Restart does

**Restart** restarts the DNS server inside the app, not the app itself; the window stays open. It does this, in order:

1. **Stops listening for DNS queries.** Queries already being answered are finished first. New queries get no answer until the server listens again, usually a moment later; most devices ask again on their own.
2. **Empties the caches** listed below.
3. **Opens port 53 again** on every address the server uses. If that fails, the **Dashboard** shows the reason, and the button is called **Retry** when the server is not running at all.
4. **Restarts the web server** of **Remote administration**, if that service is _Enabled_ and Local mode is off.

A paused server stays paused after a restart.

### Caches that Restart empties

- **DNS cache**: every answer from upstream servers and recursive lookups, including the answers kept longer by **Cache+** and the "name does not exist" answers.
- **Recursive lookups**: which name servers are in charge of each domain, their addresses, how fast they answered, and which lookups failed a moment ago.
- **DNSSEC**: the keys of domains that were already checked.
- **Your own data kept in memory**: zones, records, upstream servers, domains that are always forwarded, DNSSEC exceptions and domains allowed by the rebinding protection. They are read again from the app's database when they are next needed; nothing is lost.

The first lookup of each name after a restart is therefore slower, until the caches fill again.

Restart does not delete or change your zones, settings, block lists, Allow Lists or **Statistics**. It cannot empty the caches of your devices and browsers either: they may keep an old address until its TTL runs out.

### When to use Restart

- **The DNS server is not running**, because another program used port 53. Stop that program, then click **Retry**.
- **The Dashboard warns that some addresses could not be opened.** Remove the cause, then restart to try all of them again.
- **A domain still gives old or failing answers after Clear cache.** **Clear cache** in **Settings** empties the DNS cache and what recursive lookups learned, without interrupting the server, so try it first. Restart also forgets the DNSSEC keys, which helps when a domain has just changed its keys.

You do not need to restart after changing zones, records, upstream servers, block lists, Allow Lists or settings, or after joining another network: the app applies those changes on its own.
