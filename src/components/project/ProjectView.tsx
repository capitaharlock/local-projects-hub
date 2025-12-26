import React, { useState, useEffect, useRef } from 'react';
import GridLayout from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { Project, TerminalConfig } from '../../types';
import { TerminalWidget, TerminalWidgetRef } from '../terminal';
import { AddTerminalModal, EditProjectModal } from '../modals';
import { Plus, Play, Square, Trash2, LayoutGrid, Edit2 } from 'lucide-react';
import clsx from 'clsx';

const ReactGridLayout = GridLayout as any;

interface ProjectViewProps {
  project: Project;
  onUpdate: (project: Project) => void;
  onDelete: () => void;
  runningTerminals: Set<string>;
  setRunningTerminals: React.Dispatch<React.SetStateAction<Set<string>>>;
}

const ProjectView: React.FC<ProjectViewProps> = ({
  project,
  onUpdate,
  onDelete,
  runningTerminals,
  setRunningTerminals,
}) => {
  const [layoutWidth, setLayoutWidth] = useState(1200);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const terminalRefs = useRef<Map<string, TerminalWidgetRef>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    setLayoutWidth(containerRef.current.offsetWidth);
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setLayoutWidth(entry.contentRect.width);
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const handleLayoutChange = (layout: Array<{ i: string; x: number; y: number; w: number; h: number }>) => {
    const newTerminals = project.terminals.map((t) => {
      const l = layout.find((item) => item.i === t.id);
      if (l) {
        return { ...t, x: l.x, y: l.y, w: l.w, h: l.h };
      }
      return t;
    });
    onUpdate({ ...project, terminals: newTerminals });
  };

  const handleAddTerminal = (terminal: TerminalConfig) => {
    onUpdate({ ...project, terminals: [...project.terminals, terminal] });
  };

  const handleRemoveTerminal = (id: string) => {
    if (runningTerminals.has(id)) {
      stopTerminal(id);
    }
    onUpdate({ ...project, terminals: project.terminals.filter((t) => t.id !== id) });
  };

  const handleUpdateTerminalConfig = (newConfig: TerminalConfig) => {
    const newTerminals = project.terminals.map((t) => (t.id === newConfig.id ? newConfig : t));
    onUpdate({ ...project, terminals: newTerminals });
  };

  const startTerminal = async (t: TerminalConfig) => {
    if (runningTerminals.has(t.id)) return;

    const result = await window.electron.terminal.create({
      id: t.id,
      cwd: t.cwd,
      command: t.command,
    });

    if (result.success) {
      setRunningTerminals((prev) => new Set(prev).add(t.id));
    } else {
      alert(`Failed to start ${t.name}: ${result.error}`);
    }
  };

  const stopTerminal = (id: string) => {
    const terminal = project.terminals.find((t) => t.id === id);
    window.electron.terminal.kill(id, terminal?.stopCommand);
    setRunningTerminals((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const startAll = () => {
    project.terminals.forEach((t) => startTerminal(t));
  };

  const stopAll = () => {
    project.terminals.forEach((t) => {
      if (runningTerminals.has(t.id)) {
        stopTerminal(t.id);
        const terminalRef = terminalRefs.current.get(t.id);
        terminalRef?.clearTerminal();
      }
    });
  };

  const layout = project.terminals.map((t) => ({
    i: t.id,
    x: t.x ?? 0,
    y: t.y ?? 0,
    w: t.w ?? 6,
    h: t.h ?? 4,
  }));

  const projectRunningCount = project.terminals.filter((t) => runningTerminals.has(t.id)).length;
  const hasRunningTerminals = projectRunningCount > 0;

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a]">
      <div className="flex items-center justify-between px-8 py-5 border-b border-gray-800 bg-[#0a0a0a]">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-[#161616] border border-gray-800 rounded-xl">
            <LayoutGrid size={22} className="text-blue-500" />
          </div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white leading-tight tracking-tight">
              {project.name}
            </h2>
            <button
              onClick={() => setIsEditingName(true)}
              className="p-1.5 rounded-md hover:bg-blue-500/10 text-gray-500 hover:text-blue-400 transition-colors"
              title="Edit Project Name"
            >
              <Edit2 size={14} />
            </button>
            <div className="text-xs text-gray-500 ml-2">{project.terminals.length} terminals</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={hasRunningTerminals ? stopAll : startAll}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm',
              hasRunningTerminals
                ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/30'
                : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/30'
            )}
          >
            {hasRunningTerminals ? (
              <>
                <Square size={16} fill="currentColor" /> Stop All Services
              </>
            ) : (
              <>
                <Play size={16} fill="currentColor" /> Start All Services
              </>
            )}
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-3 py-2 bg-[#161616] hover:bg-[#202020] text-gray-200 rounded-lg text-sm transition-colors border border-gray-700"
          >
            <Plus size={18} /> Add Terminal
          </button>

          <button
            onClick={onDelete}
            className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-900/10 rounded-lg transition-colors ml-1"
            title="Delete Project"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto p-6 bg-[#0a0a0a]" ref={containerRef}>
        {project.terminals.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-5 animate-in fade-in duration-500">
            <div className="w-20 h-20 rounded-2xl bg-[#161616] border border-gray-800 flex items-center justify-center shadow-xl">
              <LayoutGrid size={40} className="text-gray-700" />
            </div>
            <div className="text-center">
              <p className="text-lg font-medium text-gray-300">No terminals yet</p>
              <p className="text-sm text-gray-600 mt-1 max-w-xs mx-auto">
                Add your first terminal service to get started with this project.
              </p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-all shadow-lg shadow-blue-900/20"
            >
              Add your first terminal
            </button>
          </div>
        ) : (
          <ReactGridLayout
            className="layout"
            layout={layout}
            cols={12}
            rowHeight={60}
            width={layoutWidth - 48}
            isDraggable={true}
            isResizable={true}
            onLayoutChange={handleLayoutChange}
            draggableHandle=".draggable-handle"
            margin={[16, 16]}
          >
            {project.terminals.map((t) => (
              <div key={t.id} className="relative group">
                <TerminalWidget
                  ref={(ref) => {
                    if (ref) {
                      terminalRefs.current.set(t.id, ref);
                    } else {
                      terminalRefs.current.delete(t.id);
                    }
                  }}
                  config={t}
                  isRunning={runningTerminals.has(t.id)}
                  onStart={() => startTerminal(t)}
                  onStop={() => stopTerminal(t.id)}
                  onRemove={() => handleRemoveTerminal(t.id)}
                  onConfigChange={handleUpdateTerminalConfig}
                />
              </div>
            ))}
          </ReactGridLayout>
        )}
      </div>

      <AddTerminalModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddTerminal}
      />

      <EditProjectModal
        isOpen={isEditingName}
        onClose={() => setIsEditingName(false)}
        projectName={project.name}
        onSave={(newName) => onUpdate({ ...project, name: newName })}
      />
    </div>
  );
};

export default ProjectView;
