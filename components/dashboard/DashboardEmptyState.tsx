import React from 'react';
import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { GlowButton } from '../ui/GlowButton';
import { GridPattern } from '../ui/GridPattern';

interface DashboardEmptyStateProps {
  onNewProject: () => void;
  onQuickCreate: () => void;
  className?: string;
}

/**
 * Empty state shown when the user has no projects yet.
 */
export function DashboardEmptyState({
  onNewProject,
  onQuickCreate,
}: DashboardEmptyStateProps) {
  return (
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
          <GlowButton onClick={onNewProject}>
            <Plus className="w-4 h-4" />
            New Blueprint
          </GlowButton>
          <GlowButton variant="outline" onClick={onQuickCreate}>
            Quick Start
          </GlowButton>
        </div>
      </div>
    </motion.div>
  );
}
