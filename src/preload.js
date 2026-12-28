const { contextBridge, ipcRenderer: i } = require('electron');
contextBridge.exposeInMainWorld('api', {
  load: () => i.invoke('load'), save: d => i.invoke('save', d), fetchSongs: () => i.invoke('fetch-songs'), importSongs: () => i.invoke('import'), exportSongs: s => i.invoke('export', s),
  webSearch: q => i.invoke('web-search', q), readClipboard: () => i.invoke('clipboard'),
  checkUpdate: () => i.invoke('update-check'), installUpdate: () => i.invoke('update-install'),
  pickImage: () => i.invoke('pick-image'), exportPptx: d => i.invoke('pptx', d), displays: () => i.invoke('displays'),
  toggleOutput: id => i.send('toggle-output', id), slide: s => i.send('slide', s), key: k => i.send('key', k),
  onSlide: f => i.on('slide', (_, s) => f(s)), onKey: f => i.on('key', (_, k) => f(k)), onOutput: f => i.on('output', (_, on, ext) => f(on, ext))
});
