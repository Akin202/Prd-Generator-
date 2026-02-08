import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Clock,
  FileText,
  Trash2,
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
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { GlowButton } from '../components/ui/GlowButton';
import { TiltCard } from '../components/ui/TiltCard';
import { GridPattern } from '../components/ui/GridPattern';
import type { ProjectVision, TechStack } from '../types';

type NewProjectStep = 'closed' | 'vision' | 'techstack';
type ViewMode = 'grid' | 'list';

const BORDER_COLORS = ['border-l-terminal-green', 'border-l-terminal-cyan', 'border-l-terminal-orange', 'border-l-terminal-purple'];

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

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

  const getPhaseBadge = (preview: string) => {
    if (!preview || preview === 'Start chatting to build blueprint...') {
      return { label: 'Draft', color: 'bg-zinc-700/50 text-zinc-400 border border-zinc-600/30' };
    }
    return { label: 'Building', color: 'bg-terminal-green/10 text-terminal-green border border-terminal-green/20' };
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  return (
    <main className="max-w-7xl mx-auto px-6 lg:px-8 py-10 relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-bold font-display mb-1 flex items-center gap-2">
            <span className="text-terminal-green/50 font-mono text-lg">&gt;_</span>
            {user?.displayName
              ? `welcome_back, ${user.displayName.split(' ')[0]}`
              : 'your_projects'}
            <span className="w-2 h-5 bg-terminal-green animate-typing-cursor" />
          </h1>
          <p className="text-zinc-500 text-sm font-mono">
            {projects.length === 0
              ? '// create your first blueprint to get started'
              : `// ${projects.length} blueprint${projects.length === 1 ? '' : 's'}`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <GlowButton onClick={() => setNewProjectStep('vision')} size="sm">
            <Plus className="w-4 h-4" />
            New Blueprint
          </GlowButton>
        </div>
      </div>

      {/* Search + View Toggle */}
      {projects.length > 0 && (
        <div className="flex items-center gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="search blueprints..."
              className="w-full pl-10 pr-4 py-2.5 bg-forge-input border border-white/[0.06] rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-terminal-green/30 focus:ring-1 focus:ring-terminal-green/20 transition-all text-sm font-mono"
            />
          </div>
          <div className="flex items-center bg-forge-card border border-white/[0.06] rounded-xl overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2.5 transition-all ${viewMode === 'grid' ? 'bg-terminal-green/10 text-terminal-green' : 'text-zinc-600 hover:text-zinc-300'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2.5 transition-all ${viewMode === 'list' ? 'bg-terminal-green/10 text-terminal-green' : 'text-zinc-600 hover:text-zinc-300'}`}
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
          className="flex flex-col items-center justify-center py-24 text-center relative"
        >
          <GridPattern dotColor="rgba(0, 255, 136, 0.04)" />
          <div className="relative z-10">
            <div className="w-20 h-20 rounded-2xl bg-terminal-green/10 border border-terminal-green/20 flex items-center justify-center mb-6 mx-auto">
              <span className="text-3xl font-mono text-terminal-green font-bold">{'{ }'}</span>
            </div>
            <h2 className="text-2xl font-bold font-display mb-2">No blueprints yet</h2>
            <p className="text-zinc-500 mb-8 max-w-md font-mono text-sm">
              // create your first project and let architect pro
              <br />// guide you through building a production-ready PRD
            </p>
            <div className="flex items-center gap-3 justify-center">
              <GlowButton onClick={() => setNewProjectStep('vision')}>
                <Plus className="w-4 h-4" />
                New Blueprint
              </GlowButton>
              <GlowButton variant="outline" onClick={handleQuickCreate}>
                Quick Start
              </GlowButton>
            </div>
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
            const borderColor = BORDER_COLORS[idx % BORDER_COLORS.length];

            return viewMode === 'grid' ? (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <TiltCard tiltAmount={5}>
                  <SpotlightCard
                    className={`cursor-pointer border-l-[3px] ${borderColor}`}
                  >
                    <div className="p-5" onClick={() => handleOpenProject(project.id)}>
                      {/* Delete Button */}
                      <button
                        onClick={(e) => handleDeleteProject(project.id, e)}
                        className="absolute top-3 right-3 p-1.5 text-zinc-700 hover:text-terminal-red hover:bg-terminal-red/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all z-20"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Version Badge */}
                      <div className="absolute top-3 right-3 text-[10px] font-mono text-zinc-600">
                        v0.{idx + 1}
                      </div>

                      {/* Project Icon */}
                      <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mb-4">
                        <FileText className="w-5 h-5 text-terminal-green" />
                      </div>

                      {/* Project Name */}
                      <h3 className="text-white font-semibold text-sm mb-1 truncate pr-6 font-display">
                        {project.name}
                      </h3>

                      {/* Preview */}
                      <p className="text-zinc-600 text-xs line-clamp-2 mb-4 min-h-[2rem] font-mono">
                        {project.preview || '// no preview available'}
                      </p>

                      {/* Footer */}
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider font-mono ${badge.color}`}>
                          {badge.label}
                        </span>
                        <div className="flex items-center gap-1 text-zinc-600 text-[11px] font-mono">
                          <Clock className="w-3 h-3" />
                          {formatTime(project.lastModified)}
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </TiltCard>
              </motion.div>
            ) : (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.03 }}
                onClick={() => handleOpenProject(project.id)}
                className={`group flex items-center gap-4 p-4 bg-forge-card hover:bg-forge-elevated border border-white/[0.06] hover:border-terminal-green/20 border-l-[3px] ${borderColor} rounded-xl cursor-pointer transition-all`}
              >
                <div className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4 text-terminal-green" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-medium text-sm truncate font-display">{project.name}</h3>
                  <p className="text-zinc-600 text-xs truncate font-mono">{project.preview || '// no preview'}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shrink-0 font-mono ${badge.color}`}>
                  {badge.label}
                </span>
                <div className="flex items-center gap-1 text-zinc-600 text-[11px] shrink-0 font-mono">
                  <Clock className="w-3 h-3" />
                  {formatTime(project.lastModified)}
                </div>
                <button
                  onClick={(e) => handleDeleteProject(project.id, e)}
                  className="p-1.5 text-zinc-700 hover:text-terminal-red hover:bg-terminal-red/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-terminal-green transition-colors shrink-0" />
              </motion.div>
            );
          })}
        </div>
      )}

      {/* No search results */}
      {projects.length > 0 && filteredProjects.length === 0 && searchQuery && (
        <div className="text-center py-16">
          <p className="text-zinc-500 font-mono">// no blueprints match &quot;{searchQuery}&quot;</p>
        </div>
      )}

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
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-forge-card border border-white/[0.06] rounded-2xl p-8 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close */}
              <button
                onClick={() => {
                  setNewProjectStep('closed');
                  setPendingVision(null);
                }}
                className="absolute top-4 right-4 p-2 text-zinc-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Pipeline Progress */}
              <div className="flex items-center gap-3 mb-6 font-mono text-sm">
                <div
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${
                    newProjectStep === 'vision'
                      ? 'bg-terminal-green/10 text-terminal-green border border-terminal-green/20'
                      : 'bg-terminal-green/5 text-terminal-green/50'
                  }`}
                >
                  <span className="font-bold">01</span> vision
                </div>
                <div className="w-8 h-px bg-white/10" />
                <div
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${
                    newProjectStep === 'techstack'
                      ? 'bg-terminal-green/10 text-terminal-green border border-terminal-green/20'
                      : 'bg-white/[0.03] text-zinc-600'
                  }`}
                >
                  <span className="font-bold">02</span> stack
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
    </main>
  );
};

export default DashboardPage;
