export type TerminalType = 'database' | 'api' | 'frontend' | 'worker' | 'tunnel';

export interface TerminalConfig {
  id: string;
  name: string;
  cwd: string;
  command: string;
  stopCommand?: string;
  port?: string;
  autoRestart?: boolean;
  type?: TerminalType;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}

export interface Project {
  id: string;
  name: string;
  terminals: TerminalConfig[];
}

export interface ElectronAPI {
  store: {
    get: (key: string) => Promise<any>;
    set: (key: string, value: any) => Promise<void>;
    delete: (key: string) => Promise<void>;
  };
  terminal: {
    create: (config: { id: string; cwd: string; command: string }) => Promise<{ success: boolean; error?: string }>;
    write: (id: string, data: string) => void;
    resize: (id: string, cols: number, rows: number) => void;
    kill: (id: string, stopCommand?: string) => void;
    onData: (callback: (data: { id: string; data: string }) => void) => () => void;
    onExit: (callback: (data: { id: string; exitCode: number }) => void) => () => void;
  };
  openBrowser: (url: string) => Promise<{ success: boolean; error?: string }>;
}

declare global {
  interface Window {
    electron: ElectronAPI;
  }
}
