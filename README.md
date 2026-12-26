# Aradhana

A free song lyrics presenter for churches: choose songs on the laptop, show clean slides on the projector. Built and tested for Mac (Apple Silicon); Windows and Linux are planned.

- Nepali songs with romanized English, plus public-domain English hymns
- Screens for welcome, photos and special days
- Customisable text and backgrounds, chords with transpose, service lists, PowerPoint export

Run from source: `npm install`, then `npm start`. Tests: `npm test`.

## Importing many songs
Text file (`.txt`), songs separated by a line of `===`:

    {title: Song name}
    {artist: Writer}
    {number: 12}
    {copyright: Used with permission of ...}
    Verse 1:
    [G]First line
    Second line

    Chorus:
    Chorus line
    ===
    {title: Next song}
    ...

JSON also works: `[{"title":"","author":"","number":"","rights":"","text":""}]`.

Import only songs you wrote, public-domain songs, or songs you have permission to use.

## Licence and credits
The program code is MIT licensed (see LICENSE). **The licence does not cover the song lyrics.**

- `src/library.json`: Nepali songs from the app *Nepali Christian Lyrics & Chords*. They belong to their writers. Do not make this repository public unless you have permission to share them.
- `src/english.json`: public-domain texts from the Open Hymnal Project.

Developed by Pravesh G Sharma (pravesharma34@gmail.com) · Built with Claude
