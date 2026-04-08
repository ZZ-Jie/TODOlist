import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { LazyStore } from '@tauri-apps/plugin-store';

const store = new LazyStore('todos.json');
const appWindow = getCurrentWebviewWindow();

export const tauriAPI = {
  toggleAlwaysOnTop: async () => {
    const isAlwaysOnTop = await appWindow.isAlwaysOnTop();
    await appWindow.setAlwaysOnTop(!isAlwaysOnTop);
    return !isAlwaysOnTop;
  },
  getAlwaysOnTop: async () => {
    return await appWindow.isAlwaysOnTop();
  },
  getMaximized: async () => {
    return await appWindow.isMaximized();
  },
  onWindowMaximized: (callback: (isMaximized: boolean) => void) => {
    appWindow.onResized(async () => {
      const maximized = await appWindow.isMaximized();
      callback(maximized);
    });
  },
  getTodos: async () => {
    const todos = await store.get<any[]>('todos');
    return todos || [];
  },
  setTodos: async (todos: any[]) => {
    await store.set('todos', todos);
    await store.save();
  },
  minimizeWindow: async () => {
    await appWindow.minimize();
  },
  maximizeWindow: async () => {
    if (await appWindow.isMaximized()) {
      await appWindow.unmaximize();
    } else {
      await appWindow.maximize();
    }
  },
  closeWindow: async () => {
    await appWindow.close();
  }
};

// 保持与 Electron 接口一致
(window as any).electronAPI = tauriAPI;
