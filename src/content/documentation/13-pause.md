## Pause, restart and the logs

**Pause** stops answering from your own zones and stops blocking names with block lists. Every query, including names in your zones, then goes to the upstream servers. **Resume** switches your zones back on. **Restart** closes and reopens the listeners and empties the caches; use it after fixing a port conflict.

**Logs** lists every query of the last 7 days with its result and where the answer came from: your own zone, the cache (**Cache**, or **Cache+** when it was kept longer than its TTL), an upstream server, or a block list (**Block list match**, in red). **Statistics** charts the same data. **Events** records starts, stops, errors and configuration changes. Both lists are split into pages: choose how many rows a page shows, move between pages with the links above or below the list, and click a column heading to sort by it; click it again to reverse the order. See **Log viewer** for the columns, results and filters of Logs.
