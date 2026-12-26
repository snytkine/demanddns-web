# App privacy

This page covers the Demand DNS app, the free version and PRO. For this website, see [Privacy](/privacy).

**The short version:** the app keeps its data on your computer. It has no analytics, no advertising and no user account with us, and it does not send us your zones, settings, logs or statistics.

## What the app keeps on your computer

- **Your setup:** zones and records, upstream servers, block lists, Allow Lists, settings and certificates, until you change or delete them.
- **Logs:** each DNS query, with the name that was looked up, the time, the result and the IP address of the device that asked. The free version keeps them for 24 hours. PRO keeps them for 30 days, or for a shorter time you choose in **Settings**. You can clear the log at any time.
- **Statistics:** counts for the last 30 days. The names asked for most, the busiest devices and the domains blocked most are counted from the logs, for as long as those are kept.
- **Events:** what happened in the app, such as changed settings, errors and update checks. Events can contain names and addresses. They are kept until you uninstall the app.
- **Remote administration accounts:** the usernames, and the passwords only as a hash, from which the password cannot be read.

The database of the app is not encrypted. Anyone who can open the files of your user account on that computer can read it.

## What leaves your computer

- **DNS queries.** Names the app cannot answer itself are sent to the upstream DNS servers you choose. Their operators see the names and your public IP address, and handle them under their own privacy policies. With DNS over HTTPS, TLS or QUIC, others on the way cannot read the names. Plain DNS is not encrypted.
- **Recursive lookups (PRO).** If you choose them, the app asks the name servers on the Internet that are in charge of a name, without encryption. It also asks a few root servers whether this works from your network.
- **Update checks.** The app asks GitHub for the list of releases when it starts and every 12 hours. GitHub sees your IP address and that the request comes from Demand DNS, but not your version, your system or anything about your network. You can switch automatic checks off in **Settings**. GitHub handles the request under its own [privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

The app opens this website or GitHub in your browser only when you click a button or link that leads there. What you write in an issue on GitHub is public, so leave out private names, addresses and passwords.

## Who can see the data on your network

Remote administration is off until you add an account and switch it on. People who log in to it can see the logs, statistics and settings the web interface shows. Choose which computers may connect, and switch **https** on so that others on the network cannot read along.

## Other people on your network

If other devices use your server, the logs show which names they look up. Tell the people who use them, and follow the privacy laws that apply to you, especially at work.

## Exported files

An export is written only where you choose to save it. It is not encrypted and can hold your zones, settings, upstream servers and Allow Lists. It never holds accounts, passwords, logs or statistics.

## Deleting your data

Clear the logs under **Logs**, or click **Uninstall** at the bottom of **Settings** to remove the app and everything it saved. Files you exported stay where you saved them.

## Changes and questions

If a new version of the app handles data differently, this page is updated. Ask questions on [GitHub](https://github.com/snytkine/demanddns-web/issues), where they are public.

The terms for using the app are in the [App license](/app-license).
