import React from 'react';
import { motion } from 'framer-motion';
import { Clock, FileText, Trash2, ChevronRight } from 'lucide-react';
import { SpotlightCard } from '../ui/SpotlightCard';
import { TiltCard } from '../ui/TiltCard';
import type { ProjectMetadata } from '../../types';

type ViewMode = 'grid' | 'list';

const BORDER_COLORS = ['border-l-terminal-green', 'border-l-terminal-cyan', 'border-l-terminal-orange', 'border-l-terminal-purple'];

interface ProjectGridProps {
  projects: ProjectMetadata[];
  viewMode: ViewMode;
  onOpenProject: (id: string) => void;
  onDeleteProject: (id: string, e: React.MouseEvent) => void;
  className?: string;
}

/**
 * Renders the project list in either grid or list view mode.
 */
export function ProjectGrid({
  projects,
  viewMode,
  onOpenProject,
  onDeleteProject,
}: ProjectGridProps) {
  if (projects.length === 0) return null;

  return (
    <div
      className={
        viewMode === 'grid'
          ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
          : 'flex flex-col gap-3'
      }
    >
      {projects.map((project, idx) => {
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
                <div className="p-5" onClick={() => onOpenProject(project.id)}>
                  <button
                    onClick={(e) => onDeleteProject(project.id, e)}
                    className="absolute top-3 right-3 p-1.5 text-zinc-700 hover:text-terminal-red hover:bg-terminal-red/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all z-20"
                    aria-label={`Delete project ${project.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div className="absolute top-3 right-3 text-[10px] font-mono text-zinc-600">
                    v0.{idx + 1}
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mb-4">
                    <FileText className="w-5 h-5 text-terminal-green" />
                  </div>

                  <h3 className="text-white font-semibold text-sm mb-1 truncate pr-6 font-display">
                    {project.name}
                  </h3>

                  <p className="text-zinc-600 text-xs line-clamp-2 mb-4 min-h-[2rem] font-mono">
                    {project.preview || '// no preview available'}
                  </p>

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
            onClick={() => onOpenProject(project.id)}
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
              onClick={(e) => onDeleteProject(project.id, e)}
              className="p-1.5 text-zinc-700 hover:text-terminal-red hover:bg-terminal-red/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0"
              aria-label={`Delete project ${project.name}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-terminal-green transition-colors shrink-0" />
          </motion.div>
        );
      })}
    </div>
  );
}

// ---- Helpers ----

function getPhaseBadge(preview: string) {
  if (!preview || preview === 'Start chatting to build blueprint...') {
    return { label: 'Draft', color: 'bg-zinc-700/50 text-zinc-400 border border-zinc-600/30' };
  }
  return { label: 'Building', color: 'bg-terminal-green/10 text-terminal-green border border-terminal-green/20' };
}

function formatTime(dateStr: string) {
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
}
