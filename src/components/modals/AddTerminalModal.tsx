import React, { useState } from 'react';
import { TerminalConfig, TerminalType } from '../../types';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import { v4 as uuidv4 } from 'uuid';

interface AddTerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (terminal: TerminalConfig) => void;
}

const AddTerminalModal: React.FC<AddTerminalModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [cwd, setCwd] = useState('~');
  const [command, setCommand] = useState('');
  const [stopCommand, setStopCommand] = useState('');
  const [port, setPort] = useState('');
  const [autoRestart, setAutoRestart] = useState(false);
  const [type, setType] = useState<TerminalType>('api');

  const resetForm = () => {
    setName('');
    setCwd('~');
    setCommand('');
    setStopCommand('');
    setPort('');
    setAutoRestart(false);
    setType('api');
  };

  const handleSubmit = () => {
    if (!name || !cwd || !command) return;

    const newTerminal: TerminalConfig = {
      id: uuidv4(),
      name,
      cwd,
      command,
      stopCommand: stopCommand || undefined,
      port: port || undefined,
      autoRestart,
      type,
      x: 0,
      y: Infinity,
      w: 12,
      h: 3,
    };

    onAdd(newTerminal);
    onClose();
    resetForm();
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add New Terminal"
      footer={
        <>
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors hover:bg-white/5 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-blue-900/20"
          >
            Add Terminal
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
          label="Working Directory (Absolute Path)"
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

export default AddTerminalModal;
