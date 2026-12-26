const { app, BrowserWindow, shell, clipboard } = require('electron'), fs = require('fs');
const dir = '/tmp/wp-e2e6'; app.setPath('userData', dir); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
// start from a library saved by the previous version
const lib = JSON.parse(fs.readFileSync(require('path').join(__dirname, '../src/library.json'))).songs;
fs.writeFileSync(dir + '/library.json', JSON.stringify({ bundled: 2, songs: lib, set: [] }));
let opened = ''; shell.openExternal = async u => { opened = u; };
require(require('path').join(__dirname, '../src/main.js'));
const w = ms => new Promise(r => setTimeout(r, ms));
app.whenReady().then(async () => { await w(3500);
  const c = BrowserWindow.getAllWindows()[0], run = s => c.webContents.executeJavaScript(s).catch(e => console.log('FAIL', s, e.message));
  c.webContents.on('console-message', e => console.log('CONSOLE', e.message));
  c.setContentSize(1440, 900); await w(500);
  const shot = async n => { await w(900); fs.writeFileSync('/tmp/shots/' + n, (await c.webContents.capturePage()).toPNG()); };
  await run(`window.confirm=()=>true; $('blank').click()`); await shot('v61-menu.png');
  console.log('delete', await run(`const n=db.screens.length; [...document.querySelectorAll('#menu .sr .m')].find(b=>b.textContent==='Delete').click(); [n, db.screens.length, $('menu').hidden, db.screens.map(s=>s.name).join(', ')].join('|')`));
  console.log('font', await run(`editScreen(db.screens[0]); const f=$('sForm').querySelector('select'); f.value='ITF Devanagari'; f.onchange(); $('scr').close('ok'); db.opt.theme.font`)); await w(300);
  console.log('screenfont', await run(`db.screens[0].font + ' / ' + screenData(db.screens[0].id).theme.font`));
  app.exit(0); });
