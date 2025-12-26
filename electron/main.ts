import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'path';
import os from 'os';
import * as pty from 'node-pty';
import { fileURLToPath } from 'url';
import Store from 'electron-store';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const store = new Store();

let mainWindow: BrowserWindow | null = null;
const ptyProcesses: Record<string, pty.IPty> = {};

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false 
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist-react/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
    Object.keys(ptyProcesses).forEach((id) => {
      try {
        ptyProcesses[id].kill();
      } catch (e) {
        console.error(`Failed to kill pty ${id}`, e);
      }
    });
  });
};

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

ipcMain.handle('terminal-create', (event, { id, cwd, command }) => {
  const shellPath = process.env[os.platform() === 'win32' ? 'COMSPEC' : 'SHELL'] || '/bin/bash';

  try {
    const ptyProcess = pty.spawn(shellPath, [], {
      name: 'xterm-color',
      cols: 80,
      rows: 30,
      cwd: cwd || process.env.HOME,
      env: process.env as Record<string, string>,
    });

    ptyProcesses[id] = ptyProcess;

    ptyProcess.onData((data) => {
      if (mainWindow) {
        mainWindow.webContents.send('terminal-incoming-data', { id, data });
      }
    });
    
    ptyProcess.onExit(({ exitCode }) => {
      if (mainWindow) {
        mainWindow.webContents.send('terminal-exit', { id, exitCode });
      }
      delete ptyProcesses[id];
    });
    
    if (command) {
      ptyProcess.write(`${command}\r`);
    }

    return { success: true };
  } catch (error: any) {
    console.error('Error creating terminal:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.on('terminal-write', (event, { id, data }) => {
  const ptyProcess = ptyProcesses[id];
  if (ptyProcess) {
    ptyProcess.write(data);
  }
});

ipcMain.on('terminal-resize', (event, { id, cols, rows }) => {
  const ptyProcess = ptyProcesses[id];
  if (ptyProcess) {
    ptyProcess.resize(cols, rows);
  }
});

ipcMain.on('terminal-kill', (event, { id, stopCommand }) => {
  const ptyProcess = ptyProcesses[id];
  if (ptyProcess) {
    if (stopCommand) {
      ptyProcess.write(`${stopCommand}\r`);
      setTimeout(() => {
        if (ptyProcesses[id]) {
          ptyProcess.kill();
          delete ptyProcesses[id];
        }
      }, 2000);
    } else {
      ptyProcess.kill();
      delete ptyProcesses[id];
    }
  }
});

ipcMain.handle('store-get', (event, key) => {
  return (store as any).get(key);
});

ipcMain.handle('store-set', (event, key, value) => {
  (store as any).set(key, value);
});

ipcMain.handle('store-delete', (event, key) => {
  (store as any).delete(key);
});

ipcMain.handle('open-browser', (event, url) => {
  try {
    shell.openExternal(url);
    return { success: true };
  } catch (error: any) {
    console.error('Error opening browser:', error);
    return { success: false, error: error.message };
  }
});
