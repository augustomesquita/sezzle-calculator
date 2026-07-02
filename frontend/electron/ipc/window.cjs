// IPC handlers for the custom window chrome (frameless window controls).
// Kept in its own module so main.cjs stays a thin composition root.

/**
 * @param {import('electron').IpcMain} ipcMain
 * @param {() => import('electron').BrowserWindow | undefined} getWindow
 */
function registerWindowIpc(ipcMain, getWindow) {
  ipcMain.on('window:minimize', () => getWindow()?.minimize())

  ipcMain.on('window:maximize', () => {
    const win = getWindow()
    if (!win) return
    if (win.isMaximized()) win.unmaximize()
    else win.maximize()
  })

  ipcMain.on('window:close', () => getWindow()?.close())
}

module.exports = { registerWindowIpc }
