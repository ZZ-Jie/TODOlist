const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { default: Store } = require('electron-store');

const store = new Store();

function createWindow () {
  const mainWindow = new BrowserWindow({
    width: 400,
    height: 660,
    minWidth: 340,
    minHeight: 460,
    frame: false,
    show: false,
    backgroundColor: '#000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
    }
  });

  mainWindow.setMenu(null);

  const isDev = !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // IPC 功能
  ipcMain.handle('toggle-always-on-top', () => {
    const isAlwaysOnTop = mainWindow.isAlwaysOnTop();
    mainWindow.setAlwaysOnTop(!isAlwaysOnTop);
    return !isAlwaysOnTop;
  });

  ipcMain.handle('get-always-on-top', () => {
    return mainWindow.isAlwaysOnTop();
  });

  ipcMain.handle('get-maximized', () => {
    return mainWindow.isMaximized();
  });

  ipcMain.handle('get-todos', () => store.get('todos', []));

  ipcMain.on('set-todos', (event, todos) => store.set('todos', todos));

  ipcMain.on('minimize-window', () => mainWindow.minimize());

  ipcMain.on('maximize-window', () => {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  });

  // 监听窗口最大化/还原事件，通知渲染进程
  mainWindow.on('maximize', () => {
    mainWindow.webContents.send('window-maximized', true);
  });

  mainWindow.on('unmaximize', () => {
    mainWindow.webContents.send('window-maximized', false);
  });

  ipcMain.on('close-window', () => mainWindow.close());
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
