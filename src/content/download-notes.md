## Before you install

- **Mac:** open the downloaded `.dmg`, accept the license and drag Demand DNS to Applications. The app is signed and notarized by Apple, so
  macOS opens it without an "unidentified developer" warning.
- **Windows:** run the downloaded `-setup.exe`. The installer is not code-signed yet, so Windows SmartScreen may say it
  protected your PC. Choose _More info_, then _Run anyway_.
- **Linux:** tested on Ubuntu 24.04. It should also work on systems based on Ubuntu 22.04 or later, such as Linux Mint. Fedora and other systems without `.deb` packages are not supported. Most PCs have an Intel or AMD processor; the ARM
  package is for computers such as a Raspberry Pi with a 64-bit system. Not sure? `dpkg --print-architecture` prints
  `amd64` for Intel and AMD, or `arm64` for ARM. Install the file in a terminal with
  `sudo apt install ./<file>.deb`. See [Demand DNS on Linux](/documentation/linux).
- **Check your download:** each file has a SHA-256 checksum next to it. Compare it with `shasum -a 256 <file>` on a Mac,
  `Get-FileHash <file>` in PowerShell on Windows, or `sha256sum <file>` on Linux.

## After you download

1. Install Demand DNS on a machine on your local network.
2. Open the administration GUI and complete the initial setup.
3. Follow the [Documentation](/documentation) to add records and point your devices at the server.
