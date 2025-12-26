import React from 'react';
import { Project } from '../../types';
import clsx from 'clsx';
import { Folder, FolderOpen, Plus, Command } from 'lucide-react';

interface SidebarProps {
  projects: Project[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAddProject: () => void;
  runningTerminals: Set<string>;
}

const Sidebar: React.FC<SidebarProps> = ({
  projects,
  selectedId,
  onSelect,
  onAddProject,
  runningTerminals,
}) => {
  const sortedProjects = [...projects].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="flex flex-col h-full bg-[#111] border-r border-gray-800">
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-900/20">
            <Command className="text-white" size={16} />
          </div>
          <span className="font-bold text-white tracking-tight">Manager</span>
        </div>

        <div className="flex items-center justify-between mt-6 mb-2">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Projects</h2>
          <button
            onClick={onAddProject}
            className="text-gray-400 hover:text-white hover:bg-gray-800 p-1 rounded transition-colors"
            title="Create New Project"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
        {sortedProjects.map((project) => {
          const isSelected = selectedId === project.id;
          const hasRunningTerminals = project.terminals.some((t) => runningTerminals.has(t.id));
          const runningCount = project.terminals.filter((t) => runningTerminals.has(t.id)).length;

          return (
            <div
              key={project.id}
              className={clsx(
                'group flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200 text-sm font-medium',
                isSelected
                  ? 'bg-[#1a1a1a] text-white ring-1 ring-gray-700 shadow-sm'
                  : 'text-gray-400 hover:bg-[#161616] hover:text-gray-200'
              )}
              onClick={() => onSelect(project.id)}
            >
              <div className="relative">
                {isSelected ? (
                  <FolderOpen size={16} className="text-blue-500" />
                ) : (
                  <Folder size={16} className="group-hover:text-gray-300 transition-colors" />
                )}
                <div
                  className={clsx(
                    'absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border border-[#111] transition-colors',
                    hasRunningTerminals ? 'bg-emerald-500' : 'bg-gray-600'
                  )}
                />
              </div>
              <span className="truncate flex-1">{project.name}</span>
              {hasRunningTerminals && (
                <span className="text-[10px] text-emerald-500 font-mono">{runningCount}</span>
              )}
            </div>
          );
        })}

        {projects.length === 0 && (
          <div className="text-center py-12 px-4 text-gray-600 text-sm">
            <p>No projects found.</p>
            <button
              onClick={onAddProject}
              className="mt-3 text-xs text-blue-400 hover:text-blue-300 hover:underline transition-colors"
            >
              Create your first project
            </button>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-800 bg-[#0e0e0e]">
        <div className="text-[10px] text-gray-600 text-center font-mono">
          v1.0.0 • Local Projects Hub
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
