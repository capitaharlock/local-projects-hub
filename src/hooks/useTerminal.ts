import { useEffect, useRef, useCallback } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { TERMINAL_THEME, TERMINAL_OPTIONS } from '../constants/terminal';

interface UseTerminalOptions {
  terminalId: string;
  isRunning: boolean;
}

interface UseTerminalReturn {
  terminalRef: React.RefObject<HTMLDivElement>;
  clearTerminal: () => void;
  copyTerminalContent: () => Promise<void>;
}

export function useTerminal({ terminalId, isRunning }: UseTerminalOptions): UseTerminalReturn {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const isRunningRef = useRef(isRunning);
  const fitRafRef = useRef<number | null>(null);

  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  const scheduleFit = useCallback(() => {
    if (fitRafRef.current !== null) {
      cancelAnimationFrame(fitRafRef.current);
    }

    fitRafRef.current = requestAnimationFrame(() => {
      const container = terminalRef.current;
      const term = xtermRef.current;
      const fitAddon = fitAddonRef.current;

      if (!container || !term || !fitAddon) return;
      if (container.clientWidth <= 0 || container.clientHeight <= 0) return;

      try {
        fitAddon.fit();
      } catch {
        return;
      }

      if (isRunningRef.current) {
        window.electron.terminal.resize(terminalId, term.cols, term.rows);
      }
    });
  }, [terminalId]);

  useEffect(() => {
    if (!terminalRef.current) return;

    const term = new Terminal({
      ...TERMINAL_OPTIONS,
      theme: TERMINAL_THEME,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    scheduleFit();

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    const cleanupDataListener = window.electron.terminal.onData(({ id, data }) => {
      if (id === terminalId) {
        term.write(data);
      }
    });

    term.onData((data) => {
      if (isRunningRef.current) {
        window.electron.terminal.write(terminalId, data);
      }
    });

    const observer = new ResizeObserver(() => {
      scheduleFit();
    });

    observer.observe(terminalRef.current);

    return () => {
      cleanupDataListener();
      observer.disconnect();
      if (fitRafRef.current !== null) {
        cancelAnimationFrame(fitRafRef.current);
      }
      term.dispose();
      xtermRef.current = null;
      fitAddonRef.current = null;
    };
  }, [terminalId, scheduleFit]);

  const clearTerminal = useCallback(() => {
    xtermRef.current?.clear();
  }, []);

  const copyTerminalContent = useCallback(async () => {
    const term = xtermRef.current;
    if (!term) return;

    const buffer = term.buffer.active;
    let content = '';
    for (let i = 0; i < buffer.length; i++) {
      const line = buffer.getLine(i);
      if (line) {
        content += line.translateToString(true) + '\n';
      }
    }

    try {
      await navigator.clipboard.writeText(content);
    } catch (err) {
      console.error('Failed to copy terminal content:', err);
    }
  }, []);

  return {
    terminalRef: terminalRef as React.RefObject<HTMLDivElement>,
    clearTerminal,
    copyTerminalContent,
  };
}
