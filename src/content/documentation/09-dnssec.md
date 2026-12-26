## DNSSEC validation

### What DNSSEC is

With **DNSSEC**, the owner of a domain signs its DNS records. A resolver that validates checks those signatures against a chain of trust that starts at the DNS root, whose keys are built into the app. Only signed domains can be checked, and most domains are not signed: their answers are shown as **Unsigned**, which is normal.

### What it protects against

DNSSEC detects answers that were forged or changed on the way: cache poisoning, an attacker on the network, or an upstream server that is compromised or dishonest. It helps most on networks you do not trust. Devices that understand the _AD_ ("authentic data") bit can also tell a verified answer from an unverified one. DNSSEC does not hide your queries; that is what DoH, DoT and DoQ are for, and they work well together.

### Off, Log only and Enforce

Choose the mode under **Settings** > **DNSSEC validation**. Only answers from upstream servers and recursive lookups are checked; answers from your own zones and block lists are not.

- **Off**: nothing is checked.
- **Log only** (the default): every answer is checked and the outcome is shown in **Logs** and **Statistics**, but nothing is blocked. It is safe to leave on, and it shows which domains would fail before you enforce. Devices do not wait for the check: they get the answer first, and its row appears in Logs once the check is done.
- **Enforce** (PRO): answers that fail the check (**Bogus**), and answers that cannot be checked because the keys could not be fetched (**Indeterminate**), are blocked. Clients get SERVFAIL with an Extended DNS Error that says why. Verified answers get the AD bit for clients that ask for DNSSEC.

The first lookup in a domain the app has not seen before costs a few extra round trips to fetch its keys. The keys are then reused for every name in that domain, and each answer is checked once, when it is cached. Only Enforce makes devices wait for this, and with upstream servers it fetches the keys while the answer is on its way.

### When Enforce can make lookups fail

- **A domain with broken DNSSEC**, such as expired signatures or a failed key change. It works on resolvers that do not validate, but not here. Add the domain as an exception until its owner fixes it.
- **A wrong system clock.** Signatures are valid only between two dates, so every signed domain fails. An event in **Events** suggests checking the date and time when this looks likely.
- **An upstream server or network that strips DNSSEC records**, as some ISP resolvers, hotel Wi-Fi and company firewalls do. Every signed domain then fails. _Test_ under **Upstream DNS** tells whether a server passes signatures on; choose one that does, or use DoH, DoT or DoQ.
- **Internal company names** that differ from the public, signed version of the domain, also when you listed the domain under **Always forward these domains**. Add them as exceptions.
- **Old or unknown signing algorithms** are treated as unsigned: they are not blocked, but they are not protected either.

If many lookups fail and you are not sure why, switch to Log only and look at the DNSSEC column in Logs.

### Exceptions

Answers for a domain on the exception list, and for all its subdomains, are never checked. Add or remove exceptions under the mode in Settings; the change applies at once, and answers already cached for the domain are checked again. A device can also ask for an answer without the check by setting the _CD_ ("checking disabled") bit in its query, which some validating devices do; the app honours it in every mode.

### In the logs and statistics

Logs has a **DNSSEC** column and filter: **Secure** (signed and verified), **Unsigned** (the domain does not use DNSSEC), **Bogus** (the check failed) and **Indeterminate** (could not be checked). Statistics counts each outcome. A burst of Bogus answers is recorded in Events.
