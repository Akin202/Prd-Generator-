import React, { useState, useRef, useEffect } from 'react';
import { ProjectMetadata } from '../types';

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

  if (!isOpen) return null;

  const sidebarItems = [
    { icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>, label: "New chat", onClick: onCreateProject, id: "new" },
    { icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>, label: "Search chats", id: "search" },
  ];

  return (
    <div className="flex flex-col h-full bg-[#171717] w-64 shrink-0 transition-all duration-300">
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {sidebarItems.map(item => (
          <button
            key={item.id}
            onClick={item.onClick}
            className="w-full flex items-center gap-3 px-3 py-2 text-[15px] font-normal text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors group"
          >
            <span className="text-zinc-100">{item.icon}</span>
            <span className="flex-1 text-left">{item.label}</span>
          </button>
        ))}

        <div className="pt-6 pb-2 px-3 text-[12px] font-semibold text-zinc-500 uppercase tracking-wider">
          Your chats
        </div>

        <div className="space-y-0.5">
          {projects.sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()).map((project) => {
            const isActive = activeProjectId === project.id;
            const isEditing = editingId === project.id;

            return (
              <div
                key={project.id}
                onClick={() => !isEditing && onSelectProject(project.id)}
                className={`group flex items-center gap-2 px-3 py-2 text-[14px] rounded-lg cursor-pointer transition-colors ${
                  isActive ? 'bg-[#212121]' : 'hover:bg-zinc-800'
                }`}
              >
                {isEditing ? (
                  <input
                    ref={inputRef}
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={handleSaveRename}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveRename()}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full bg-black border border-indigo-500 rounded px-1.5 py-0.5 text-sm text-white focus:outline-none"
                  />
                ) : (
                  <>
                    <span className="flex-1 truncate text-zinc-200">
                      {project.name}
                    </span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => handleStartRename(e, project)} className="p-1 hover:text-white text-zinc-500"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                      <button onClick={(e) => onDeleteProject(project.id, e)} className="p-1 hover:text-red-400 text-zinc-500"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-3">
        <div className="flex items-center gap-3 px-3 py-2 hover:bg-zinc-800 rounded-lg cursor-pointer transition-colors">
          <div className="w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center text-[11px] font-bold text-white uppercase">
            MU
          </div>
          <div className="flex-1">
            <div className="text-[14px] text-zinc-100 font-medium">Architect User</div>
            <div className="text-[11px] text-zinc-500">Free</div>
          </div>
          <button className="px-2 py-1 bg-[#212121] border border-zinc-700 rounded-md text-[10px] text-zinc-300 font-semibold hover:bg-zinc-700 transition-colors">
            Upgrade
          </button>
        </div>
      </div>
    </div>
  );
};
