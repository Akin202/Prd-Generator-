// ============================================================
// DashboardPage — Project overview grid with "New Project" flow
// Replaces jumping straight into workspace; shows all projects
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Sparkles,
  Clock,
  FileText,
  Trash2,
  Settings,
  LogOut,
  Search,
  LayoutGrid,
  List,
  ChevronRight,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useAuth } from '../hooks/useAuth';
import { VisionForm } from '../components/setup/VisionForm';
import { TechStackConfig } from '../components/setup/TechStackConfig';
import type { ProjectVision, TechStack } from '../types';

type NewProjectStep = 'closed' | 'vision' | 'techstack';
type ViewMode = 'grid' | 'list';

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const {
    projects,
    initialize,
    setCurrentUser,
    loadProject,
    createNewProject,
    deleteProject,
    setProjectVision,
    setTechStack,
  } = useAppStore();

  const [newProjectStep, setNewProjectStep] = useState<NewProjectStep>('closed');
  const [pendingVision, setPendingVision] = useState<ProjectVision | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Sync auth user and initialize store
  useEffect(() => {
    setCurrentUser(user ?? null);
  }, [user, setCurrentUser]);

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Filter projects by search
  const filteredProjects = projects.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ---- Handlers ----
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
      if (window.confirm('Delete this project? This cannot be undone.')) {
        deleteProject(id);
      }
    },
    [deleteProject]
  );

  const handleVisionSubmit = useCallback((vision: ProjectVision) => {
    setPendingVision(vision);
    setNewProjectStep('techstack');
  }, []);

  const handleTechStackSubmit = useCallback(
    (stack: TechStack) => {
      // Create project with vision + tech stack, then navigate
      createNewProject();
      const state = useAppStore.getState();
      const newId = state.activeProjectId;

      if (pendingVision) {
        setProjectVision(pendingVision);
        // Rename to project name from vision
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

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/');
  }, [logout, navigate]);

  // ---- Phase badge helper ----
  const getPhaseBadge = (preview: string) => {
    if (!preview || preview === 'Start chatting to build blueprint...') {
      return { label: 'New', color: 'bg-zinc-700 text-zinc-300' };
    }
    return { label: 'In Progress', color: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' };
  };

  // ---- Time formatting ----
  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Top Navigation */}
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-2xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-white via-indigo-200 to-purple-200 bg-clip-text text-transparent">
              Architect Pro
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/app/settings')}
              className="p-2.5 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>

            {user && (
              <div className="flex items-center gap-3 pl-3 border-l border-white/10">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold">
                  {user.displayName?.[0] || user.email?.[0] || '?'}
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">
              {user?.displayName ? `Welcome back, ${user.displayName.split(' ')[0]}` : 'Your Projects'}
            </h1>
            <p className="text-zinc-500">
              {projects.length === 0
                ? 'Create your first project to get started.'
                : `${projects.length} project${projects.length === 1 ? '' : 's'}`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setNewProjectStep('vision')}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-semibold transition-all shadow-lg shadow-indigo-600/25 hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
          </div>
        </div>

        {/* Search + View Toggle */}
        {projects.length > 0 && (
          <div className="flex items-center gap-3 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all text-sm"
              />
            </div>
            <div className="flex items-center bg-white/[0.04] border border-white/[0.08] rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 transition-all ${viewMode === 'grid' ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 transition-all ${viewMode === 'list' ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {projects.length === 0 && newProjectStep === 'closed' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/20 flex items-center justify-center mb-6">
              <FileText className="w-10 h-10 text-indigo-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No projects yet</h2>
            <p className="text-zinc-500 mb-8 max-w-md">
              Create your first project and let Architect Pro guide you through building a production-ready PRD.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setNewProjectStep('vision')}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-semibold transition-all shadow-lg shadow-indigo-600/25"
              >
                <Plus className="w-4 h-4" />
                New Project
              </button>
              <button
                onClick={handleQuickCreate}
                className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 rounded-xl font-medium transition-all"
              >
                Quick Start
              </button>
            </div>
          </motion.div>
        )}

        {/* Project Grid / List */}
        {filteredProjects.length > 0 && (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                : 'flex flex-col gap-3'
            }
          >
            {filteredProjects.map((project, idx) => {
              const badge = getPhaseBadge(project.preview);

              return viewMode === 'grid' ? (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => handleOpenProject(project.id)}
                  className="group relative p-5 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] hover:border-indigo-500/30 rounded-2xl cursor-pointer transition-all duration-200"
                >
                  {/* Delete Button */}
                  <button
                    onClick={(e) => handleDeleteProject(project.id, e)}
                    className="absolute top-3 right-3 p-1.5 text-zinc-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Project Icon */}
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/15 to-purple-500/15 border border-indigo-500/20 flex items-center justify-center mb-4">
                    <FileText className="w-5 h-5 text-indigo-400" />
                  </div>

                  {/* Project Name */}
                  <h3 className="text-white font-semibold text-sm mb-1 truncate pr-6">
                    {project.name}
                  </h3>

                  {/* Preview */}
                  <p className="text-zinc-500 text-xs line-clamp-2 mb-4 min-h-[2rem]">
                    {project.preview || 'No preview available'}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${badge.color}`}>
                      {badge.label}
                    </span>
                    <div className="flex items-center gap-1 text-zinc-600 text-[11px]">
                      <Clock className="w-3 h-3" />
                      {formatTime(project.lastModified)}
                    </div>
                  </div>

                  {/* Hover arrow */}
                  <div className="absolute bottom-5 right-5 opacity-0 group-hover:opacity-100 transition-all">
                    <ChevronRight className="w-4 h-4 text-indigo-400" />
                  </div>
                </motion.div>
              ) : (
                /* List View */
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  onClick={() => handleOpenProject(project.id)}
                  className="group flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] hover:border-indigo-500/30 rounded-xl cursor-pointer transition-all"
                >
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500/15 to-purple-500/15 border border-indigo-500/20 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium text-sm truncate">{project.name}</h3>
                    <p className="text-zinc-500 text-xs truncate">{project.preview || 'No preview'}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shrink-0 ${badge.color}`}>
                    {badge.label}
                  </span>
                  <div className="flex items-center gap-1 text-zinc-600 text-[11px] shrink-0">
                    <Clock className="w-3 h-3" />
                    {formatTime(project.lastModified)}
                  </div>
                  <button
                    onClick={(e) => handleDeleteProject(project.id, e)}
                    className="p-1.5 text-zinc-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-indigo-400 transition-colors shrink-0" />
                </motion.div>
              );
            })}
          </div>
        )}

        {/* No search results */}
        {projects.length > 0 && filteredProjects.length === 0 && searchQuery && (
          <div className="text-center py-16">
            <p className="text-zinc-500">No projects match "{searchQuery}"</p>
          </div>
        )}
      </main>

      {/* New Project Modal */}
      <AnimatePresence>
        {newProjectStep !== 'closed' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => {
              setNewProjectStep('closed');
              setPendingVision(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#111113] border border-white/[0.06] rounded-2xl p-8 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => {
                  setNewProjectStep('closed');
                  setPendingVision(null);
                }}
                className="absolute top-4 right-4 p-2 text-zinc-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Step Indicator */}
              <div className="flex items-center gap-3 mb-6">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    newProjectStep === 'vision'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-indigo-600/20 text-indigo-300'
                  }`}
                >
                  1
                </div>
                <div className="w-8 h-0.5 bg-white/10" />
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    newProjectStep === 'techstack'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white/5 text-zinc-500'
                  }`}
                >
                  2
                </div>
              </div>

              {/* Step Content */}
              {newProjectStep === 'vision' && (
                <VisionForm onSubmit={handleVisionSubmit} initialVision={pendingVision ?? undefined} />
              )}
              {newProjectStep === 'techstack' && (
                <TechStackConfig
                  onSubmit={handleTechStackSubmit}
                  onBack={() => setNewProjectStep('vision')}
                />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardPage;
