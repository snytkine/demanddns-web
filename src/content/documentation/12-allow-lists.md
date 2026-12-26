## Allow Lists

An **Allow List** holds domains that are never blocked, even when a block list contains them. Use it when a block list blocks something you need, such as an analytics site you work with. Allow Lists are a PRO feature: the free version shows a notice under **Allow Lists** and does not use them.

### Creating a list

1. Open **Allow Lists** and click **Create Allow List**.
2. Give the list a name. For the first one you can keep the name **Default**.
3. Click **Add domain** and enter a domain. The buttons in its row change or delete it later.

With more than one list, choose the list to see and change from the menu at the top. The app remembers your choice. There can be 10 lists with 1,000 domains each. The web interface of remote administration has the same view.

![The Allow Lists view: the menu to choose a list, its switch, and its domains with the names each one matches](screenshot:allow_lists)

### One name or a whole domain

- `www.sometracker.com` allows that name only.
- `*.sometracker.com` allows `sometracker.com` and every name below it.

Enter only the domain, without `https://`, a path or a port. A domain needs at least two parts, so `*.com` is refused.

### How a query is checked

Your own zones answer first. Then the enabled Allow Lists are checked one after another. **The first match ends the search**: the other Allow Lists and all block lists are skipped, and the name is looked up as usual. Only when no Allow List has the name are the block lists checked. The order of the Allow Lists makes no difference, as a match in any of them is enough.

An Allow List only keeps block lists away from a name. DNSSEC validation and the protection against DNS rebinding still apply, and a name that your upstream server blocks stays blocked.

### The domain is still blocked

A change applies to the next query, but a device may remember a blocked answer for up to 60 seconds, and a browser for longer. Wait a minute or restart the browser. A web page may also need other names that are blocked: look for **Block list match** in **Logs**. Check that the list is switched on, too.

### After a switch to the free version

Allow Lists are kept but not used while the free version is active. They work again when PRO is active again. To save them to a file or move them to another computer, see the topic **Export and import**.
