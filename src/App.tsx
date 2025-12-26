import React, { useState, useEffect } from 'react';
import { Project } from './types';
import { Sidebar } from './components/layout';
import { ProjectView } from './components/project';
import { Modal, Input } from './components/ui';
import { LayoutGrid } from 'lucide-react';

const App: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [runningTerminals, setRunningTerminals] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const storedProjects = await window.electron.store.get('projects');
      if (storedProjects && Array.isArray(storedProjects)) {
        setProjects(storedProjects);
        if (storedProjects.length > 0 && !selectedProjectId) {
          setSelectedProjectId(storedProjects[0].id);
        }
      }
      setIsLoaded(true);
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };

  const saveProjects = async (newProjects: Project[]) => {
    setProjects(newProjects);
    await window.electron.store.set('projects', newProjects);
  };

  const handleAddProject = () => {
    if (!newProjectName.trim()) return;

    const newProject: Project = {
      id: crypto.randomUUID(),
      name: newProjectName,
      terminals: [],
    };
    const newProjects = [...projects, newProject];
    saveProjects(newProjects);
    setSelectedProjectId(newProject.id);
    setIsProjectModalOpen(false);
    setNewProjectName('');
  };

  const handleUpdateProject = (updatedProject: Project) => {
    const newProjects = projects.map((p) => (p.id === updatedProject.id ? updatedProject : p));
    saveProjects(newProjects);
  };
  
  const handleDeleteProject = (projectId: string) => {
     if (window.confirm('Are you sure you want to delete this project?')) {
        const newProjects = projects.filter(p => p.id !== projectId);
        saveProjects(newProjects);
        if (selectedProjectId === projectId) {
            setSelectedProjectId(newProjects.length > 0 ? newProjects[0].id : null);
        }
     }
  };

  if (!isLoaded) return <div className="flex h-screen items-center justify-center bg-[#0a0a0a] text-gray-500 font-medium">Loading workspace...</div>;

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-white font-sans selection:bg-blue-500/30">
      <div className="w-[260px] flex-shrink-0 z-20 shadow-2xl shadow-black/50">
        <Sidebar 
            projects={projects} 
            selectedId={selectedProjectId} 
            onSelect={setSelectedProjectId}
            onAddProject={() => setIsProjectModalOpen(true)}
            runningTerminals={runningTerminals}
        />
      </div>
      <div className="flex-1 overflow-hidden relative bg-[#0a0a0a]">
        {projects.length === 0 ? (
          <div className="flex flex-col h-full items-center justify-center text-gray-500 space-y-6 bg-[#0a0a0a] animate-in fade-in duration-500">
            <div className="w-24 h-24 rounded-3xl bg-[#111] border border-gray-800 flex items-center justify-center shadow-2xl">
                <LayoutGrid size={48} className="text-gray-700" />
            </div>
            <div className="text-center max-w-md px-6">
                <h1 className="text-2xl font-bold text-white mb-2 tracking-tight">Welcome to Project Manager</h1>
                <p className="text-gray-500 leading-relaxed">Select a project from the sidebar to view your services, or create a new project to get started.</p>
            </div>
            <button 
                onClick={() => setIsProjectModalOpen(true)}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-blue-900/30 hover:shadow-blue-900/50 hover:scale-[1.02]"
            >
                Create New Project
            </button>
          </div>
        ) : (
          <>
            {projects.map((project) => (
              <div
                key={project.id}
                className={selectedProjectId === project.id ? 'block h-full' : 'hidden'}
              >
                <ProjectView 
                  project={project} 
                  onUpdate={handleUpdateProject}
                  onDelete={() => handleDeleteProject(project.id)}
                  runningTerminals={runningTerminals}
                  setRunningTerminals={setRunningTerminals}
                />
              </div>
            ))}
          </>
        )}
      </div>

      <Modal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        title="Create New Project"
        footer={
          <>
            <button 
              onClick={() => setIsProjectModalOpen(false)}
              className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors hover:bg-white/5 rounded-lg"
            >
              Cancel
            </button>
            <button 
              onClick={handleAddProject}
              className="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-blue-900/20"
            >
              Create Project
            </button>
          </>
        }
      >
        <Input 
          label="Project Name" 
          placeholder="e.g. My Awesome Project" 
          value={newProjectName}
          onChange={(e) => setNewProjectName(e.target.value)}
          autoFocus
          onKeyDown={(e) => e.key === 'Enter' && handleAddProject()}
        />
      </Modal>
    </div>
  );
};

export default App;
