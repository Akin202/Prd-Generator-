import React, { useState, useRef, useEffect } from 'react';
import { ProjectMetadata } from '../../types';
import { PlusIcon, SettingsIcon, PencilIcon, TrashIcon } from '../ui/Icons';
import { UserMenu } from '../auth/UserMenu';
import { cn } from '../../utils/cn';

interface ProjectSidebarProps {
  projects: ProjectMetadata[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  onDeleteProject: (id: string, e: React.MouseEvent) => void;
  onRenameProject: (id: string, newName: string) => void;
  isOpen: boolean;
}

export const ProjectSidebar: React.FC<ProjectSidebarProps> = ({
  projects,
  activeProjectId,
  onSelectProject,
  onCreateProject,
  onDeleteProject,
  onRenameProject,
  isOpen
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  const handleStartRename = (e: React.MouseEvent, project: ProjectMetadata) => {
    e.stopPropagation();
    setEditingId(project.id);
    setEditValue(project.name);
  };

  const handleSaveRename = () => {
    if (editingId && editValue.trim()) {
      onRenameProject(editingId, editValue.trim());
    }
    setEditingId(null);
  };

  const sidebarClasses = cn(
    "w-[280px] shrink-0 h-full bg-[#0d0d0d] border-r border-white/5",
    "transition-transform duration-300 ease-out",
    "fixed inset-y-0 left-0 z-20 lg:relative lg:z-0",
    !isOpen && "-translate-x-full lg:translate-x-0"
  );

  return (
    <>
      {!isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-10 lg:hidden"
          onClick={() => {}}
        />
      )}
      <div className={sidebarClasses}>
        {/* Header */}
        <div className="h-16 px-4 border-b border-white/5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <span className="text-sm font-bold text-white">Architect Pro</span>
          </div>
          <button
            onClick={onCreateProject}
            className="w-8 h-8 rounded-lg hover:bg-white/5 flex items-center justify-center text-zinc-400 hover:text-white transition-all"
            aria-label="New Project"
          >
            <PlusIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Project List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">

        <div className="space-y-0.5">
          {projects.sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()).map((project) => {
            const isActive = activeProjectId === project.id;
            const isEditing = editingId === project.id;

            return (
              <div
                key={project.id}
                onClick={() => !isEditing && onSelectProject(project.id)}
                className={cn(
                  "group flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-colors",
                  isActive ? 'bg-white/5 border-l-2 border-indigo-500' : 'hover:bg-white/5'
                )}
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center shrink-0 font-semibold text-sm">
                  {project.name.charAt(0).toUpperCase()}
                </div>
                {isEditing ? (
                  <input
                    ref={inputRef}
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={handleSaveRename}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveRename()}
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 bg-zinc-900 border border-indigo-500 rounded-lg px-2 py-1 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                ) : (
                  <>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white truncate">{project.name}</div>
                      <div className="text-xs text-zinc-500 line-clamp-1">{project.preview || 'No preview'}</div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button 
                        onClick={(e) => handleStartRename(e, project)} 
                        className="p-1.5 hover:text-white text-zinc-500 hover:bg-white/5 rounded-lg transition-all"
                        aria-label="Rename project"
                      >
                        <PencilIcon className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={(e) => onDeleteProject(project.id, e)} 
                        className="p-1.5 hover:text-red-400 text-zinc-500 hover:bg-red-500/10 rounded-lg transition-all"
                        aria-label="Delete project"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

        {/* Footer — User Menu or Settings */}
        <div className="px-3 py-3 border-t border-white/5 shrink-0">
          <UserMenu />
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-all text-left mt-1">
            <SettingsIcon className="w-5 h-5" />
            <span>Settings</span>
          </button>
        </div>
      </div>
    </>
  );
};
