const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const { registerWindowIpc } = require('./ipc/window.cjs')

/** @type {import('electron').BrowserWindow | undefined} */
let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 660,
    minWidth: 360,
    minHeight: 560,
    frame: false, // custom chrome — the React TitleBar draws the controls.
    backgroundColor: '#18181b',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  registerWindowIpc(ipcMain, () => mainWindow)

  // In dev, load the Vite server (hot reload). In production, load the built
  // SPA from disk — the same bundle Docker serves via nginx.
  const devUrl = process.env.ELECTRON_RENDERER_URL
  if (devUrl) {
    mainWindow.loadURL(devUrl)
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = undefined
  })
}

app.whenReady().then(createWindow)

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
