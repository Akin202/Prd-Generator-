import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { VisionForm } from '../setup/VisionForm';
import { TechStackConfig } from '../setup/TechStackConfig';
import type { ProjectVision, TechStack } from '../../types';

type NewProjectStep = 'closed' | 'vision' | 'techstack';

interface NewProjectModalProps {
  step: NewProjectStep;
  pendingVision: ProjectVision | null;
  onClose: () => void;
  onVisionSubmit: (vision: ProjectVision) => void;
  onTechStackSubmit: (stack: TechStack) => void;
  onBack: () => void;
  className?: string;
}

/**
 * Modal for creating a new project with vision and tech stack steps.
 */
export function NewProjectModal({
  step,
  pendingVision,
  onClose,
  onVisionSubmit,
  onTechStackSubmit,
  onBack,
}: NewProjectModalProps) {
  return (
    <AnimatePresence>
      {step !== 'closed' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
          onClick={onClose}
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
              onClick={onClose}
              className="absolute top-4 right-4 p-2 text-zinc-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
              aria-label="Close new project modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Pipeline Progress */}
            <div className="flex items-center gap-3 mb-6 font-mono text-sm">
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${
                  step === 'vision'
                    ? 'bg-terminal-green/10 text-terminal-green border border-terminal-green/20'
                    : 'bg-terminal-green/5 text-terminal-green/50'
                }`}
              >
                <span className="font-bold">01</span> vision
              </div>
              <div className="w-8 h-px bg-white/10" />
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${
                  step === 'techstack'
                    ? 'bg-terminal-green/10 text-terminal-green border border-terminal-green/20'
                    : 'bg-white/[0.03] text-zinc-600'
                }`}
              >
                <span className="font-bold">02</span> stack
              </div>
            </div>

            {/* Step Content */}
            {step === 'vision' && (
              <VisionForm onSubmit={onVisionSubmit} initialVision={pendingVision ?? undefined} />
            )}
            {step === 'techstack' && (
              <TechStackConfig
                onSubmit={onTechStackSubmit}
                onBack={onBack}
              />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
