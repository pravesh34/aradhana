// In-app updates from GitHub releases. Songs, screens and settings live in the user's data folder, so an update never touches them.
const REPO = 'pravesh34/aradhana';
const num = v => String(v).replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);
function newer(a, b) { const x = num(a), y = num(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; }
const assetName = (platform, arch) => platform === 'win32' ? 'Aradhana-Setup.exe' : platform === 'darwin' ? `Aradhana-mac-${arch === 'x64' ? 'intel' : 'arm64'}.dmg` : 'Aradhana-linux-x64.tar.gz';
// Returns what to download, or null when this is already the latest. Only a file with a published checksum is accepted.
function pick(release, current, platform, arch) {
  if (!release?.tag_name || release.draft || release.prerelease || !newer(release.tag_name, current)) return null;
  const a = (release.assets || []).find(x => x.name === assetName(platform, arch)), sha = /^sha256:([0-9a-f]{64})$/.exec(a?.digest || '')?.[1];
  if (!a || !sha || !String(a.browser_download_url).startsWith(`https://github.com/${REPO}/releases/download/`)) return null;
  return { version: release.tag_name.replace(/^v/, ''), name: a.name, url: a.browser_download_url, size: a.size, sha };
}
function setup({ app, net, shell, ipcMain }) {
  const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawn } = require('child_process');
  let found = null, busy = false;
  ipcMain.handle('update-check', async () => {
    try {
      const r = await net.fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(15000) });
      if (!r.ok) return { error: true };
      found = pick(await r.json(), app.getVersion(), process.platform, process.arch);
      return { version: found?.version || '', current: app.getVersion() };
    } catch { return { error: true }; }
  });
  ipcMain.handle('update-install', async () => {
    if (!found || busy) return false;
    busy = true;
    try {
      const r = await net.fetch(found.url, { signal: AbortSignal.timeout(20 * 60000) });
      if (!r.ok) return false;
      const data = Buffer.from(await r.arrayBuffer());
      if (data.length !== found.size || crypto.createHash('sha256').update(data).digest('hex') !== found.sha) return false;
      const file = path.join(app.getPath(process.platform === 'win32' ? 'temp' : 'downloads'), found.name);
      fs.writeFileSync(file, data);
      if (process.platform === 'win32') {   // silent install over this copy, then the installer reopens the app
        spawn(file, ['/S', '/D=' + path.dirname(process.execPath)], { detached: true, stdio: 'ignore', windowsVerbatimArguments: true }).unref(); app.quit();
      } else if (process.platform === 'darwin') { if (await shell.openPath(file)) return false; }
      else shell.showItemInFolder(file);
      return true;
    } catch { return false; }
    finally { busy = false; }
  });
}
module.exports = { REPO, newer, assetName, pick, setup };
