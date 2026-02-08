import React from 'react';
import { Plus, Search, LayoutGrid, List } from 'lucide-react';
import { GlowButton } from '../ui/GlowButton';
import type { ProjectMetadata } from '../../types';

type ViewMode = 'grid' | 'list';

interface DashboardHeaderProps {
  user: { displayName: string | null } | null;
  projects: ProjectMetadata[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onNewProject: () => void;
  className?: string;
}

/**
 * Dashboard header with greeting, search bar, and view toggle.
 */
export function DashboardHeader({
  user,
  projects,
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  onNewProject,
}: DashboardHeaderProps) {
  return (
    <>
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
          <GlowButton onClick={onNewProject} size="sm">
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
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="search blueprints..."
              className="w-full pl-10 pr-4 py-2.5 bg-forge-input border border-white/[0.06] rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-terminal-green/30 focus:ring-1 focus:ring-terminal-green/20 transition-all text-sm font-mono"
              aria-label="Search blueprints"
            />
          </div>
          <div className="flex items-center bg-forge-card border border-white/[0.06] rounded-xl overflow-hidden">
            <button
              onClick={() => onViewModeChange('grid')}
              className={`p-2.5 transition-all ${viewMode === 'grid' ? 'bg-terminal-green/10 text-terminal-green' : 'text-zinc-600 hover:text-zinc-300'}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => onViewModeChange('list')}
              className={`p-2.5 transition-all ${viewMode === 'list' ? 'bg-terminal-green/10 text-terminal-green' : 'text-zinc-600 hover:text-zinc-300'}`}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
