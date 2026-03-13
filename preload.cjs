const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  toggleAlwaysOnTop: () => ipcRenderer.invoke('toggle-always-on-top'),
  getAlwaysOnTop: () => ipcRenderer.invoke('get-always-on-top'),
  getMaximized: () => ipcRenderer.invoke('get-maximized'),
  onWindowMaximized: (callback) => ipcRenderer.on('window-maximized', (_, value) => callback(value)),
  getTodos: () => ipcRenderer.invoke('get-todos'),
  setTodos: (todos) => ipcRenderer.send('set-todos', todos),
  minimizeWindow: () => ipcRenderer.send('minimize-window'),
  maximizeWindow: () => ipcRenderer.send('maximize-window'),
  closeWindow: () => ipcRenderer.send('close-window'),
});
