import React, { useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import 'xterm/css/xterm.css';
import { TerminalConfig } from '../../types';
import { useTerminal } from '../../hooks/useTerminal';
import { AUTO_RESTART_DELAY_MS } from '../../constants/terminal';
import { EditTerminalModal } from '../modals';
import {
  X,
  Play,
  Square,
  Edit2,
  RefreshCw,
  ExternalLink,
  Copy,
  Trash2,
  Database,
  Wifi,
} from 'lucide-react';

interface TerminalWidgetProps {
  config: TerminalConfig;
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  onRemove: () => void;
  onConfigChange: (config: TerminalConfig) => void;
}

export interface TerminalWidgetRef {
  clearTerminal: () => void;
}

const TerminalWidget = forwardRef<TerminalWidgetRef, TerminalWidgetProps>(
  ({ config, isRunning, onStart, onStop, onRemove, onConfigChange }, ref) => {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const { terminalRef, clearTerminal, copyTerminalContent } = useTerminal({
      terminalId: config.id,
      isRunning,
    });

    useImperativeHandle(ref, () => ({ clearTerminal }));

    useEffect(() => {
      const cleanupExitListener = window.electron.terminal.onExit(({ id, exitCode }) => {
        if (id === config.id) {
          console.log(`Terminal ${config.name} exited with code ${exitCode}`);

          if (config.autoRestart && isRunning) {
            console.log(`Auto-restarting ${config.name} in ${AUTO_RESTART_DELAY_MS / 1000}s...`);
            setTimeout(() => {
              onStart();
            }, AUTO_RESTART_DELAY_MS);
          }
        }
      });

      return () => {
        cleanupExitListener();
      };
    }, [config.id, config.name, config.autoRestart, isRunning, onStart]);

    const getTypeColor = () => {
      switch (config.type) {
        case 'database':
          return 'border-amber-500/30';
        case 'tunnel':
          return 'border-cyan-500/30';
        default:
          return 'border-gray-800';
      }
    };

    const getTypeHeaderBg = () => {
      switch (config.type) {
        case 'database':
          return 'bg-amber-500/5';
        case 'tunnel':
          return 'bg-cyan-500/5';
        default:
          return 'bg-[#1a1a1a]';
      }
    };

    const handleOpenBrowser = () => {
      if (config.port) {
        window.electron.openBrowser(`http://localhost:${config.port}`);
      }
    };

    return (
      <div
        className={`flex flex-col h-full w-full bg-[#0f0f0f] border rounded-lg overflow-hidden shadow-sm transition-shadow hover:shadow-md ${getTypeColor()}`}
      >
        <div
          className={`flex items-center justify-between px-3 py-1.5 border-b border-gray-800 draggable-handle cursor-grab active:cursor-grabbing ${getTypeHeaderBg()}`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-semibold text-xs text-gray-200 truncate">{config.name}</span>
            {config.type === 'database' && (
              <span
                className="text-[10px] px-1.5 py-0.5 bg-amber-500/10 text-amber-400 rounded border border-amber-500/20 flex items-center gap-1"
                title="Database"
              >
                <Database size={10} />
                <span className="font-medium">DB</span>
              </span>
            )}
            {config.type === 'tunnel' && (
              <span
                className="text-[10px] px-1.5 py-0.5 bg-cyan-500/10 text-cyan-400 rounded border border-cyan-500/20 flex items-center gap-1"
                title="Tunnel"
              >
                <Wifi size={10} />
                <span className="font-medium">TUNNEL</span>
              </span>
            )}
            {config.port && (
              <span className="text-[10px] px-1.5 py-0.5 bg-blue-500/10 text-blue-400 rounded border border-blue-500/20 font-mono">
                :{config.port}
              </span>
            )}
            {config.autoRestart && (
              <span
                className="text-[10px] px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/20 flex items-center gap-1"
                title="Auto-restart enabled"
              >
                <RefreshCw size={10} />
                <span className="font-medium">AUTO</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 pl-2">
            <button
              onClick={copyTerminalContent}
              className="p-1.5 rounded-md hover:bg-purple-500/10 text-gray-400 hover:text-purple-400 transition-colors"
              title="Copy terminal content"
            >
              <Copy size={12} />
            </button>
            <button
              onClick={clearTerminal}
              className="p-1.5 rounded-md hover:bg-orange-500/10 text-gray-400 hover:text-orange-400 transition-colors"
              title="Clear terminal"
            >
              <Trash2 size={12} />
            </button>
            {config.port && config.type === 'frontend' && (
              <button
                onClick={handleOpenBrowser}
                className="px-2 py-1 rounded-md hover:bg-blue-500/10 text-gray-400 hover:text-blue-400 transition-colors flex items-center gap-1 text-[10px] font-medium"
                title={`Open http://localhost:${config.port} in browser`}
              >
                <ExternalLink size={11} />
                <span>Browser</span>
              </button>
            )}
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="p-1.5 rounded-md hover:bg-blue-500/10 text-gray-400 hover:text-blue-400 transition-colors"
              title="Edit Configuration"
            >
              <Edit2 size={12} />
            </button>
            {isRunning ? (
              <button
                onClick={onStop}
                className="p-1.5 rounded-md hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"
                title="Stop Service"
              >
                <Square size={12} fill="currentColor" />
              </button>
            ) : (
              <button
                onClick={onStart}
                className="p-1.5 rounded-md hover:bg-emerald-500/10 text-gray-400 hover:text-emerald-400 transition-colors"
                title="Start Service"
              >
                <Play size={12} fill="currentColor" />
              </button>
            )}
            <button
              onClick={onRemove}
              className="p-1.5 rounded-md hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"
              title="Remove Terminal"
            >
              <X size={14} />
            </button>
          </div>
        </div>
        <div className="flex-1 relative overflow-hidden bg-[#0f0f0f]">
          <div ref={terminalRef} className="absolute inset-0 p-2" />
          {!isRunning && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none bg-[#0f0f0f]/80 backdrop-blur-[1px]">
              <div className="text-gray-600 text-sm font-medium">Offline</div>
              <div className="text-gray-700 text-xs mt-1">Ready to start</div>
            </div>
          )}
        </div>

        <EditTerminalModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          config={config}
          onSave={onConfigChange}
        />
      </div>
    );
  }
);

TerminalWidget.displayName = 'TerminalWidget';

export default TerminalWidget;
