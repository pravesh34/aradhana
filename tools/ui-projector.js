const { app, BrowserWindow, screen } = require('electron'), fs = require('fs'), { execSync } = require('child_process');
const dir = '/tmp/wp-proj'; app.setPath('userData', dir); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);

const w = ms => new Promise(r => setTimeout(r, ms));
// A stand-in second display: the app's own logic and windows are real, only the display list is faked.
let extra = false; const real = () => screen.getPrimaryDisplay();
app.whenReady().then(() => {
screen.getAllDisplays = () => [real(), ...(extra ? [{ id: 2, label: 'Projector', bounds: { x: 1600, y: 0, width: 1280, height: 720 }, size: { width: 1280, height: 720 } }] : [])];
screen.getDisplayMatching = () => real();
});
const second = () => { extra = true; screen.emit('display-added'); };
require(require('path').join(__dirname, '../src/main.js'));
app.whenReady().then(async () => { await w(3500);
  const c = BrowserWindow.getAllWindows()[0], run = (s, win = c) => win.webContents.executeJavaScript(s).catch(e => console.log('FAIL', s.slice(0, 80), e.message));
  const outs = () => BrowserWindow.getAllWindows().filter(x => x !== c);
  const info = () => `displays=${screen.getAllDisplays().length} windows=${BrowserWindow.getAllWindows().length} ${outs().map(o => JSON.stringify(o.getBounds()) + ' fs=' + o.isFullScreen()).join()}`;
  const text = () => outs()[0] ? run(`document.getElementById('stage').innerText.replace(/\\n+/g,' / ').slice(0,80) || '(blank)'`, outs()[0]) : '(no projector window)';
  console.log('1 start', info());
  await run(`open(db.songs.find(s=>s.title==='Amazing Grace').id); $('proj').click()`); await w(1500);
  console.log('2 present, one screen', info(), await run(`$('msg').textContent`));
  second(); await w(3000);
  console.log('3 plugged in while presenting', info());
  await run(`go(0)`); await w(800); console.log('4 first slide', await text());
  await run(`key('ArrowRight')`); await w(800); console.log('5 next', await text());
  if (outs()[0]) { outs()[0].webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Left' }); await w(800); console.log('6 key pressed on projector window', await text()); }
  await run(`showScreen(db.screens[0].id)`); await w(900); console.log('7 welcome screen', await text());
  if (outs()[0]) fs.writeFileSync('/tmp/shots/proj-out.png', (await outs()[0].webContents.capturePage()).toPNG());
  await run(`key('b')`); await w(800); console.log('8 back to song', await text());
  await run(`$('proj').click()`); await w(1500); console.log('9 stop', info());
  await run(`$('proj').click()`); await w(2000); console.log('10 present again', info(), await text());
  extra = false; screen.emit('display-removed'); await w(3000); console.log('11 unplugged', info(), await run(`$('proj').textContent`));
  second(); await w(3000); console.log('12 plugged back', info(), await text());
  app.exit(0); });
