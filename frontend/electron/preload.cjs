const { contextBridge, ipcRenderer } = require('electron')

// Expose a minimal, typed bridge for the custom window chrome. contextIsolation
// keeps the renderer sandboxed; only these three no-argument channels cross the
// boundary. The renderer sees this as `window.desktop` (see src/env.d.ts).
contextBridge.exposeInMainWorld('desktop', {
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),
})
