import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAppStore } from '../stores/useAppStore';
import { useAuth } from '../hooks/useAuth';

import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { DashboardEmptyState } from '../components/dashboard/DashboardEmptyState';
import { ProjectGrid } from '../components/dashboard/ProjectGrid';
import { NewProjectModal } from '../components/dashboard/NewProjectModal';
import { ConfirmDeleteModal } from '../components/modals/ConfirmDeleteModal';

import type { ProjectVision, TechStack } from '../types';

type NewProjectStep = 'closed' | 'vision' | 'techstack';
type ViewMode = 'grid' | 'list';

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Selective subscriptions — only re-render when needed
  const projects = useAppStore((s) => s.projects);
  const initialize = useAppStore((s) => s.initialize);
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);
  const loadProject = useAppStore((s) => s.loadProject);
  const createNewProject = useAppStore((s) => s.createNewProject);
  const deleteProject = useAppStore((s) => s.deleteProject);
  const setProjectVision = useAppStore((s) => s.setProjectVision);
  const setTechStack = useAppStore((s) => s.setTechStack);

  const [newProjectStep, setNewProjectStep] = useState<NewProjectStep>('closed');
  const [pendingVision, setPendingVision] = useState<ProjectVision | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setCurrentUser(user ?? null);
  }, [user, setCurrentUser]);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const filteredProjects = projects.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenProject = useCallback(
    (id: string) => {
      loadProject(id);
      navigate(`/app/${id}`);
    },
    [loadProject, navigate]
  );

  const handleDeleteProject = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setPendingDeleteId(id);
    },
    []
  );

  const handleConfirmDelete = useCallback(() => {
    if (pendingDeleteId) {
      deleteProject(pendingDeleteId);
    }
    setPendingDeleteId(null);
  }, [pendingDeleteId, deleteProject]);

  const handleCancelDelete = useCallback(() => {
    setPendingDeleteId(null);
  }, []);

  const handleVisionSubmit = useCallback((vision: ProjectVision) => {
    setPendingVision(vision);
    setNewProjectStep('techstack');
  }, []);

  const handleTechStackSubmit = useCallback(
    (stack: TechStack) => {
      createNewProject();
      const state = useAppStore.getState();
      const newId = state.activeProjectId;

      if (pendingVision) {
        setProjectVision(pendingVision);
        if (newId) {
          useAppStore.getState().renameProject(newId, pendingVision.projectName);
        }
      }
      setTechStack(stack);
      setNewProjectStep('closed');
      setPendingVision(null);

      if (newId) {
        navigate(`/app/${newId}`);
      }
    },
    [createNewProject, pendingVision, setProjectVision, setTechStack, navigate]
  );

  const handleQuickCreate = useCallback(() => {
    createNewProject();
    const state = useAppStore.getState();
    if (state.activeProjectId) {
      navigate(`/app/${state.activeProjectId}`);
    }
  }, [createNewProject, navigate]);

  const handleCloseModal = useCallback(() => {
    setNewProjectStep('closed');
    setPendingVision(null);
  }, []);

  return (
    <main className="max-w-7xl mx-auto px-6 lg:px-8 py-10 relative">
      <DashboardHeader
        user={user}
        projects={projects}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onNewProject={() => setNewProjectStep('vision')}
      />

      {/* Empty State */}
      {projects.length === 0 && newProjectStep === 'closed' && (
        <DashboardEmptyState
          onNewProject={() => setNewProjectStep('vision')}
          onQuickCreate={handleQuickCreate}
        />
      )}

      {/* Project Grid / List */}
      <ProjectGrid
        projects={filteredProjects}
        viewMode={viewMode}
        onOpenProject={handleOpenProject}
        onDeleteProject={handleDeleteProject}
      />

      {/* No search results */}
      {projects.length > 0 && filteredProjects.length === 0 && searchQuery && (
        <div className="text-center py-16">
          <p className="text-zinc-500 font-mono">// no blueprints match &quot;{searchQuery}&quot;</p>
        </div>
      )}

      {/* New Project Modal */}
      <NewProjectModal
        step={newProjectStep}
        pendingVision={pendingVision}
        onClose={handleCloseModal}
        onVisionSubmit={handleVisionSubmit}
        onTechStackSubmit={handleTechStackSubmit}
        onBack={() => setNewProjectStep('vision')}
      />

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={pendingDeleteId !== null}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </main>
  );
};

export default DashboardPage;
