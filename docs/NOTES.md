# Working notes

## Layout
- `src/main.js` windows, projector screen, saving, file dialogs
- `src/app.js` home and presenting screens; `src/screens.js` welcome and special-day screens
- `src/render.js` draws every slide (preview, cards, projector)
- `src/core.js` song parsing, search, chords; `src/pptx.js` PowerPoint export
- `tools/` UI test scripts and `hymns.py` (converts Open Hymnal ABC files). The UI tests were written for different versions, may need updating, and write screenshots to /tmp/shots.
- `design/` early mockups and screenshots

## Run and test
    npm install
    npm start
    npm test

## Mac build (Apple Silicon)
    npx electron-packager . Aradhana --platform=darwin --arch=arm64 --out=dist --overwrite --icon=build/icon.icns --app-bundle-id=org.aradhana.app --ignore='^/(out|dist|test|tools|design|docs|build|data)($|/)'
The app is ad-hoc signed, not notarized, so macOS asks for "Open Anyway" the first time.

## Next
1. Final review on Mac.
2. Windows installer (.exe) and Linux package, after the Mac version is approved.
3. Not yet tested on a real projector.
4. "Back up" saves songs only, not screens.
