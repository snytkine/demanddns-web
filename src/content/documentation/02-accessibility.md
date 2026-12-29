## Accessibility and keyboard shortcuts

> This feature is available since version 1.6.0

Everything in Demand DNS can be done with the keyboard alone, with a screen reader such as VoiceOver on macOS or NVDA and Narrator on Windows, and at large sizes. The app follows the display settings of your system.

### Finding shortcuts

- On macOS, the menus at the top of the screen list every command with its keys: **File**, **Edit**, **View**, **Go** (every view) and **Help**.
- A button with a shortcut shows it in its tooltip, for example **Add zone (⌘+N)**, and screen readers announce it.
- The sidebar shows the keys that reach it next to **Menu** at its top, and those that show or hide its labels next to **Collapse** at its bottom. **Shortcuts**, just above Collapse, opens the list of shortcuts and shows its keys.
- **Keyboard Shortcuts** lists them all: press ⌃⌘+/ (Ctrl+Shift+/ on Windows and Linux), or choose it in the Help menu or in the menu of the menu bar or tray icon.

The remote web interface uses the same keys to go to the sidebar, show or hide the sidebar and list the shortcuts, with the same hints, as those of the computer the browser runs on. Every other shortcut, such as ⌘F, stays the browser's. See **Remote web interface** below.

### Shortcuts

| Action                                                                        | macOS  | Windows        | Linux          |
| ----------------------------------------------------------------------------- | ------ | -------------- | -------------- |
| Add a zone on Own Zones, or a record on a zone's page                         | `⌘+N`  | `Ctrl+N`       | `Ctrl+N`       |
| Go to the search or filter field on Own Zones, Logs, Events and Documentation | `⌘+F`  | `Ctrl+F`       | `Ctrl+F`       |
| Show the sidebar with its labels, or only its icons                           | `⌃⌘+S` | `Ctrl+Shift+S` | `Ctrl+Shift+S` |
| Switch between the light and the dark appearance                              | `⇧⌘+D` | `Ctrl+Shift+D` | `Ctrl+Shift+D` |
| Make everything in the window larger, up to 300%                              | `⌘+=`  | `Ctrl+=`       | `Ctrl+=`       |
| Make everything in the window smaller                                         | `⌘+-`  | `Ctrl+-`       | `Ctrl+-`       |
| Show the window at 100% again                                                 | `⌘+0`  | `Ctrl+0`       | `Ctrl+0`       |
| Open Settings                                                                 | `⌘+,`  | `Ctrl+,`       | `Ctrl+,`       |
| Show the list of shortcuts                                                    | `⌃⌘+/` | `Ctrl+Shift+/` | `Ctrl+Shift+/` |
| Go to the sidebar, on the view you are in, ready for the arrow keys           | `⌃⌘+M` | `F6`           | `F6`           |
| Quit the app; closing the window keeps it running in the menu bar or tray     | `⌘+Q`  | `Ctrl+Q`       | `Ctrl+Q`       |

### Moving around with the keyboard

- **⌃⌘+M** (M for Menu) on macOS, or **F6** on Windows and Linux, goes to the sidebar from anywhere in the window, to the view you are in (or the first one), ready for the arrow keys. It works the same with the sidebar collapsed to icons. The keys are shown next to **Menu** at the top of the sidebar, and are in the Go menu as Go to Sidebar. On a Mac, plain F6 works too when your keyboard sends it; on many Mac keyboards F6 is a system key, such as Do Not Disturb. From the sidebar, Tab moves on past its buttons to the view, and ⇧Tab back to the title bar.
- In the sidebar, **↑** and **↓** move between the views, **Home** and **End** go to the first and the last, and **Return** or **Space** opens the view. Tab enters the sidebar at the current view and leaves it with one more press.
- When a view opens, the focus moves to its title, so a screen reader reads where you are, and the window is named after the view.
- The first press of Tab shows **Skip to content**, which jumps past the title bar and the sidebar.
- Tab and Shift+Tab move through the fields of a form, and Return saves it. In a dialog Tab stays inside it, **Escape** closes it, and the focus goes back to where it was.
- A question before deleting starts on **Cancel**, so Return never deletes by accident.

### Zoom and text size

⌘+= (the key with + on it) makes everything in the window larger, ⌘+− smaller, and ⌘+0 shows it at 100% again (Ctrl on Windows and Linux), from 50% up to 300%. The same commands are in the View menu. The app starts at 100% each time. In the remote web interface, the zoom and text size of the browser work too.

### Display settings the app follows

- **Light or dark appearance**, which the switch in the title bar can change for the app alone.
- **Reduce motion** (macOS) and **Animation effects** off (Windows): views and dialogs appear without movement.
- **Increase contrast** (macOS): text, borders and the focus outline are stronger.
- **Contrast themes** (Windows): the app uses the colors of the theme, and switches, badges and the selected view stay visible.

### Screen readers

- **VoiceOver** (macOS): start it with ⌘F5. VO+M goes to the menus, and the rotor (VO+U) lists the headings and areas of a view.
- **NVDA** (Windows): in browse mode, H moves between headings and D between areas, and NVDA+F7 lists the links, headings and areas of a view.
- Notifications such as **Zone added** are read out without moving the focus. They stay while the pointer is over them or one has the focus.
- An error is read out at once. When it is about a field, that field is marked as invalid, the error is read with it, and the focus moves to it.

### Remote web interface

- The keys follow the computer the browser runs on, not the one Demand DNS runs on: a Mac uses ⌃⌘+M, ⌃⌘+S and ⌃⌘+/ even when it manages Demand DNS on Windows. The sidebar shows them next to **Menu**, **Shortcuts** and **Collapse**, as in the app.
- The areas are the sidebar, the title bar (with **Log out** and the light and dark switch) and the view. Each browser tab is named after its view, such as **Own Zones — Demand DNS Remote Admin**.
- On the login form, Tab moves from Username to Password to **Log in**, and Return logs in. A missing or wrong entry is marked on its field, which gets the focus. After a login ends, the form says why.
- A login ends after 30 minutes without activity. Two minutes before, a warning asks whether you are still there; **Stay logged in** has the focus, so Return keeps the login.
- The zoom and text size of the browser work. In a narrow window, or zoomed to 400%, the sidebar shows only its icons, the title bar wraps, and a wide table scrolls by itself: Tab reaches it and the arrow keys scroll it.
