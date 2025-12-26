import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  store: {
    get: (key: string) => ipcRenderer.invoke('store-get', key),
    set: (key: string, value: any) => ipcRenderer.invoke('store-set', key, value),
    delete: (key: string) => ipcRenderer.invoke('store-delete', key),
  },
  terminal: {
    create: (config: { id: string; cwd: string; command: string }) => ipcRenderer.invoke('terminal-create', config),
    write: (id: string, data: string) => ipcRenderer.send('terminal-write', { id, data }),
    resize: (id: string, cols: number, rows: number) => ipcRenderer.send('terminal-resize', { id, cols, rows }),
    kill: (id: string, stopCommand?: string) => ipcRenderer.send('terminal-kill', { id, stopCommand }),
    onData: (callback: (data: { id: string; data: string }) => void) => {
      const handler = (_event: any, value: any) => callback(value);
      ipcRenderer.on('terminal-incoming-data', handler);
      return () => ipcRenderer.removeListener('terminal-incoming-data', handler);
    },
    onExit: (callback: (data: { id: string; exitCode: number }) => void) => {
      const handler = (_event: any, value: any) => callback(value);
      ipcRenderer.on('terminal-exit', handler);
      return () => ipcRenderer.removeListener('terminal-exit', handler);
    },
  },
  openBrowser: (url: string) => ipcRenderer.invoke('open-browser', url),
});
