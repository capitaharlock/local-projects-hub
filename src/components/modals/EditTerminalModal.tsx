import React, { useState, useEffect } from 'react';
import { TerminalConfig, TerminalType } from '../../types';
import Modal from '../ui/Modal';
import Input from '../ui/Input';

interface EditTerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: TerminalConfig;
  onSave: (config: TerminalConfig) => void;
}

const EditTerminalModal: React.FC<EditTerminalModalProps> = ({
  isOpen,
  onClose,
  config,
  onSave,
}) => {
  const [name, setName] = useState(config.name);
  const [cwd, setCwd] = useState(config.cwd);
  const [command, setCommand] = useState(config.command);
  const [stopCommand, setStopCommand] = useState(config.stopCommand || '');
  const [port, setPort] = useState(config.port || '');
  const [autoRestart, setAutoRestart] = useState(config.autoRestart || false);
  const [type, setType] = useState<TerminalType>(config.type || 'api');

  useEffect(() => {
    setName(config.name);
    setCwd(config.cwd);
    setCommand(config.command);
    setStopCommand(config.stopCommand || '');
    setPort(config.port || '');
    setAutoRestart(config.autoRestart || false);
    setType(config.type || 'api');
  }, [config]);

  const handleSubmit = () => {
    onSave({
      ...config,
      name,
      cwd,
      command,
      stopCommand: stopCommand || undefined,
      port: port || undefined,
      autoRestart,
      type,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Terminal Configuration"
      footer={
        <>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors hover:bg-white/5 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-blue-900/20"
          >
            Save Changes
          </button>
        </>
      }
    >
      <div className="space-y-1">
        <Input
          label="Service Name"
          placeholder="e.g. API Server"
          value={name}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
          autoFocus
        />
        <Input
          label="Working Directory"
          placeholder="/Users/username/projects/my-api"
          value={cwd}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCwd(e.target.value)}
        />
        <Input
          label="Startup Command"
          placeholder="e.g. npm run dev"
          value={command}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCommand(e.target.value)}
        />
        <Input
          label="Stop Command (Optional)"
          placeholder="e.g. npm run stop or leave empty to kill process"
          value={stopCommand}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStopCommand(e.target.value)}
        />
        <Input
          label="Port (Optional)"
          placeholder="e.g. 3000"
          value={port}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPort(e.target.value)}
        />
        <div className="space-y-2 pt-2">
          <label className="block text-sm font-medium text-gray-300">Terminal Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as TerminalType)}
            className="w-full px-3 py-2 bg-[#0f0f0f] border border-gray-700 rounded-lg text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="api">API</option>
            <option value="frontend">Frontend</option>
            <option value="worker">Worker</option>
            <option value="database">Database</option>
            <option value="tunnel">Tunnel</option>
          </select>
        </div>
        <div className="flex items-center gap-3 pt-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoRestart}
              onChange={(e) => setAutoRestart(e.target.checked)}
              className="w-4 h-4 rounded border-gray-600 bg-[#0f0f0f] text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer"
            />
            <span className="text-sm text-gray-300 font-medium">Auto-restart on exit</span>
          </label>
          <span className="text-xs text-gray-500">Automatically restart if process stops (5s delay)</span>
        </div>
      </div>
    </Modal>
  );
};

export default EditTerminalModal;
