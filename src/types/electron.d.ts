export type Priority = 'high' | 'medium' | 'low';
export type Tag = '工作' | '生活' | '学习' | '其他';

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
  priority: Priority;
  tag: Tag | null;
}

export interface ElectronAPI {
  toggleAlwaysOnTop: () => Promise<boolean>;
  getAlwaysOnTop: () => Promise<boolean>;
  getMaximized: () => Promise<boolean>;
  onWindowMaximized: (callback: (isMaximized: boolean) => void) => void;
  getTodos: () => Promise<Todo[]>;
  setTodos: (todos: Todo[]) => void;
  minimizeWindow: () => void;
  maximizeWindow: () => void;
  closeWindow: () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
