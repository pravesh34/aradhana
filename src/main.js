const { app, BrowserWindow, ipcMain, screen, dialog, net, nativeImage, shell, clipboard, Menu } = require('electron');
const fs = require('fs'), path = require('path'), C = require('./core');
let ctl, out, last = null, presenting = false, wanted = '';
const file = () => path.join(app.getPath('userData'), 'library.json');
const prefs = { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.js') };
// The projector window exists only on a second screen. On the laptop alone, the preview in the main window is the presentation.
const tell = () => { if (ctl && !ctl.isDestroyed()) ctl.webContents.send('output', presenting, !!out); };
function openOutput() {
  if (out || !presenting) return tell();
  const here = screen.getDisplayMatching(ctl.getBounds()), all = screen.getAllDisplays();
  const ext = all.find(d => String(d.id) === wanted && d.id !== here.id) || all.find(d => d.id !== here.id);
  if (!ext) return tell();
  const win = out = new BrowserWindow({ ...ext.bounds, frame: false, backgroundColor: '#000', webPreferences: prefs });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, 'output.html'));
  win.webContents.on('did-finish-load', () => { if (last) win.webContents.send('slide', last); });
  win.once('ready-to-show', () => { if (process.platform === 'darwin') win.setSimpleFullScreen(true); else win.setFullScreen(true); ctl.focus(); });
  win.on('closed', () => { if (out !== win) return; out = null; presenting = false; tell(); });
  tell();
}
function closeOutput() { const win = out; out = null; if (win) win.close(); }
app.whenReady().then(() => {
  require('./update').setup({ app, net, shell, ipcMain });
  if (process.platform !== 'darwin') Menu.setApplicationMenu(null);   // no Electron menu bar on Windows or Linux
  ctl = new BrowserWindow({ width: 1440, height: 900, minWidth: 980, minHeight: 600, webPreferences: prefs });
  ctl.loadFile(path.join(__dirname, 'index.html'));
  ctl.on('closed', () => { ctl = null; app.quit(); });
  ipcMain.handle('load', () => {
    let d = null;
    // The app used to be called Worship Presenter: bring that library over on first run.
    if (!fs.existsSync(file())) for (const old of ['Worship Presenter', 'worship-presenter']) {
      const from = path.join(app.getPath('appData'), old, 'library.json');
      if (fs.existsSync(from)) { fs.mkdirSync(path.dirname(file()), { recursive: true }); fs.copyFileSync(from, file()); break; }
    }
    if (fs.existsSync(file())) try { d = JSON.parse(fs.readFileSync(file(), 'utf8')); }
    catch { fs.copyFileSync(file(), file() + '.damaged-' + Date.now()); }   // never overwrite a library we could not read
    const bundled = n => JSON.parse(fs.readFileSync(path.join(__dirname, n + '.json'), 'utf8')).songs;
    const addBundled = x => { const have = new Set([...x.songs.map(s => s.id), ...(x.removed || [])]); return { ...x, bundled: 5, songs: [...x.songs, ...['english', 'church'].flatMap(bundled).filter(s => !have.has(s.id))] }; };
    if (d?.bundled === 5) return d;
    if (d?.bundled >= 2) return addBundled(d);
    // First run with the bundled library: keep the user's own and edited songs, drop samples and unchanged copies.
    const lib = JSON.parse(fs.readFileSync(path.join(__dirname, 'library.json'), 'utf8')).songs;
    const stock = new Set(lib.map(x => x.title + '\n' + x.text));
    const own = (d?.songs || []).filter(x => !['s1', 's2'].includes(x.id) && !stock.has(x.title + '\n' + x.text));
    return addBundled({ ...d, songs: [...own, ...lib], set: (d?.set || []).filter(id => own.some(x => x.id === id)) });
  });
  ipcMain.handle('save', (_, d) => { fs.writeFileSync(file() + '.tmp', JSON.stringify(d, null, 1)); fs.renameSync(file() + '.tmp', file()); });
  ipcMain.handle('import', async () => {
    const r = await dialog.showOpenDialog(ctl, { properties: ['openFile', 'multiSelections'], filters: [{ name: 'Songs', extensions: ['txt', 'json', 'cho', 'chopro', 'pro'] }] });
    const songs = [], errors = [];
    for (const f of r.filePaths) try { songs.push(...C.parseImport(f, fs.readFileSync(f, 'utf8'))); } catch (e) { errors.push(path.basename(f) + ': ' + e.message); }
    return { songs, errors };
  });
  ipcMain.handle('export', async (_, songs) => {
    const r = await dialog.showSaveDialog(ctl, { defaultPath: 'songs-backup.json' });
    if (!r.canceled) fs.writeFileSync(r.filePath, JSON.stringify({ songs }, null, 1)); return !r.canceled;
  });
  ipcMain.handle('fetch-songs', async () => {
    const src = {};
    for (const n of ['artists', ...C.COLLECTIONS]) {
      const r = await net.fetch(`https://nepali-christian-songs.pages.dev/public/${n}.json`, { signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error(`The song server answered ${r.status}`);
      src[n] = await r.json();
    }
    return C.fromSource(src);
  });
  ipcMain.on('toggle-output', (_, id) => { presenting = !presenting; wanted = id; if (presenting) openOutput(); else { closeOutput(); tell(); } });
  ipcMain.handle('displays', () => screen.getAllDisplays().map((d, i) => ({ id: String(d.id), name: `${d.label || 'Screen ' + (i + 1)} (${d.size.width}×${d.size.height})` })));
  ipcMain.handle('pick-image', async () => {
    const r = await dialog.showOpenDialog(ctl, { properties: ['openFile'], filters: [{ name: 'Pictures', extensions: ['jpg', 'jpeg', 'png'] }] });
    if (r.canceled) return '';
    let img = nativeImage.createFromPath(r.filePaths[0]); if (img.isEmpty()) return '';
    if (img.getSize().width > 1920) img = img.resize({ width: 1920 });   // keeps the library file small
    return 'data:image/jpeg;base64,' + img.toJPEG(85).toString('base64');
  });
  ipcMain.handle('pptx', async (_, d) => {
    const r = await dialog.showSaveDialog(ctl, { defaultPath: 'service.pptx', filters: [{ name: 'PowerPoint', extensions: ['pptx'] }] });
    if (r.canceled) return false;
    await require('./pptx')(d, r.filePath); return true;
  });
  // Opens the search in the person's own browser. The clipboard is read only to bring back lyrics they copy afterwards.
  ipcMain.handle('web-search', (_, q) => shell.openExternal('https://www.google.com/search?q=' + encodeURIComponent(String(q).slice(0, 200) + ' lyrics')));
  ipcMain.handle('clipboard', async () => String(await clipboard.readText()).slice(0, 20000));
  ipcMain.on('slide', (_, s) => { last = s; if (out) out.webContents.send('slide', s); });
  ipcMain.on('key', (_, k) => ctl && ctl.webContents.send('key', k));
  screen.on('display-removed', () => { closeOutput(); openOutput(); });
  screen.on('display-added', () => { openOutput(); tell(); });
});
app.on('window-all-closed', () => app.quit());
