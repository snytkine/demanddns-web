## Updates

The app looks for a newer version by itself when it starts and then every 12 hours while it runs. When it finds one, a light yellow note with **Upgrade** and **Skip this version** buttons appears at the top of the **Dashboard**. **Upgrade** opens the download page of the website in your browser. **Skip this version** hides the note for that version for good; it comes back when a newer version is released. **More info** shows what is new in the version.

### Checking by hand

Click **Check for updates** in **About** to check at once. The answer, or the reason it did not work, such as being offline, is shown there. The button works even when automatic checks are switched off. A check that fails by itself is not shown anywhere except **Events**.

![About shows the version, edition and platform, and the Check for updates button](screenshot:check_for_updates)

### Switching automatic checks off

Switch off **Check for updates automatically** in **Settings**. The app then makes no request by itself and the note on the Dashboard goes away.

### What is sent

One plain HTTPS request for the list of releases of the project on GitHub, the same for every user. It does not contain the version of your app, your system, a name or anything about your network. GitHub sees your IP address, as any web site does. Which release fits your system is decided in the app. If a request fails, it is tried again after 1, 2, 4 and 8 seconds when a retry can help. Every request and its answer is recorded in **Events**.
