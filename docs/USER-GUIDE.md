# Aradhana user guide

## Before the service: connect the projector
1. Plug the projector into the laptop.
2. Use **Extend**, not Duplicate or Mirror. Windows: press **Win + P** → Extend. Mac: System Settings → Displays, turn mirroring off.
3. Open Aradhana and press **▶ Present**. The slides fill the projector; your controls stay on the laptop.

Try this once before the first Sunday you use it.

## Find a song
Type a title, number, artist or any line in the search box, or browse Bhajan, Chorus, Kids, Songs, English or Artists.

![Home page](images/home.png)

## Present
Click a slide to show it.

![Presenting screen](images/presenting.png)

| Key | Action |
|---|---|
| → ↓ Space PageDown | Next slide |
| ← ↑ PageUp | Previous slide |
| 1 – 9 | Jump to that verse |
| C | Jump to the chorus |
| B or . | Default screen, press again to return |

A presentation clicker that sends Page Up and Page Down should work too.

## Make a service list
Open each song and press **+ Add to service** in the order you will sing them. **Save list** keeps it for later. **+ Bible verse** and **+ Announcement** (on the home page) add your own slides.

## Screens: welcome, photos, special days
Press **Screens ▾** to show one. ☆ makes it the default. You can **Edit**, **Delete** or **+ Add a new screen**.

![Screens menu](images/screens-menu.png)
![Screen editor](images/screen-editor.png)
![A welcome screen on the projector](images/projector-welcome.png)

## Change how slides look
Use **Customise** on the right: Text (language order, size, lines per slide, font), Background (colour or picture), Layout, and Themes.

![Customise panel](images/customise.png)

## Add your own songs
- **+ Song**: type or paste lyrics. Leave a blank line between verses, write `Chorus:` above the chorus, put chords in brackets like `[G]`.
- **Search online**: search, copy the lyrics in your browser, come back and check them before saving.
- **Import**: many songs from one `.txt` file, separated by a line of `===`:

      {title: Song name}
      {artist: Writer}
      Verse 1:
      [G]First line

      Chorus:
      Chorus line
      ===
      {title: Next song}

Only add songs you wrote, public-domain songs, or songs you have permission to use.

## Backup and PowerPoint
**Back up** saves your songs to a file (not your screens or themes). **PowerPoint** exports the service list.

Your data is kept in `%APPDATA%\Aradhana` (Windows), `~/Library/Application Support/Aradhana` (Mac) or `~/.config/Aradhana` (Linux).

## If something goes wrong
- **Nothing on the projector:** check the display is set to Extend, then stop and press Present again.
- **Projector shows your laptop screen:** it is mirroring; switch to Extend.
