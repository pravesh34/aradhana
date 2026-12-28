# Aradhana

A free song lyrics presenter for churches. Pick songs on your laptop and show clean, large slides on the projector. Works offline.

![The projector showing a hymn](docs/images/projector-song.png)

## Features
- About 2,000 Nepali songs with romanized text, plus 265 public-domain English hymns
- One slide at a time, with a separate full-screen projector window
- Welcome, photo and special-day screens you can edit
- Text size, colours, fonts, backgrounds and saved themes
- Chords with transpose, service lists, announcements, Bible verses
- PowerPoint export, song import and backup

## Download
Get the latest version from the **[Releases page](https://github.com/pravesh34/aradhana/releases/latest)**.

| Computer | File |
|---|---|
| Windows 10/11 (64-bit) | `Aradhana-Setup.exe` |
| Mac, Apple Silicon (M1 or newer) | `Aradhana-mac-arm64.dmg` |
| Mac, Intel | `Aradhana-mac-intel.dmg` |
| Linux (64-bit) | `Aradhana-linux-x64.tar.gz` |

**Tested on:** Mac with Apple Silicon. The Windows, Intel Mac and Linux builds have not been tried on real computers yet.

### Install on Windows
1. Download and double-click `Aradhana-Setup.exe`.
2. If a blue "Windows protected your PC" box appears, click **More info**, then **Run anyway**. The app is not code-signed.
3. Aradhana appears on the desktop and in the Start menu.

### Install on Mac
1. Download the `.dmg` for your Mac (Apple menu → About This Mac shows the chip), double-click it, and drag **Aradhana** onto the Applications folder.
2. Open it once. macOS will refuse because the app is not notarized.
3. Go to **System Settings → Privacy & Security**, scroll down and click **Open Anyway**.

### Install on Linux
    tar -xzf Aradhana-linux-x64.tar.gz
    cd Aradhana-linux-x64
    ./Aradhana
If it stops with a sandbox error, run `sudo chown root chrome-sandbox && sudo chmod 4755 chrome-sandbox` in that folder.

## User guide
See **[docs/USER-GUIDE.md](docs/USER-GUIDE.md)**.

![Home page](docs/images/home.png)

## Run from source
Needs Node.js 22 or newer: `npm install`, then `npm start`. Tests: `npm test`.

Releases are built by GitHub Actions when a tag such as `v0.7.1` is pushed.

## Licence and credits
The program code is MIT licensed (see LICENSE). **The licence does not cover the song lyrics.**

- `src/library.json`: Nepali songs collected from multiple source. They belong to their writers. I do not have authority over this or rights using it under creative copyright if you are an Artist and have problem kindly contact me i will take the necessary measure .
- `src/church.json`: songs typed by our church team that were not in the collection above.
- `src/english.json`: public-domain texts from the Open Hymnal Project.

Developed by Pravesh G Sharma (pravesharma34@gmail.com) · Built with Claude

## Updates

From version 0.9.0 the app checks for a new version when it opens. Press **Update** at the top: Windows installs it and reopens; on Mac and Linux replace the old app with the downloaded one. Songs and settings are kept.
