// ============================================================
// VisionForm — "Describe Your Vision" form for new projects
// Step 1 of the new project setup flow
// ============================================================

import React, { useState } from 'react';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';
import type { ProjectVision } from '../../types';

interface VisionFormProps {
  onSubmit: (vision: ProjectVision) => void;
  initialVision?: ProjectVision;
}

const INDUSTRY_OPTIONS = [
  'FinTech',
  'HealthTech',
  'EdTech',
  'E-Commerce',
  'SaaS / B2B',
  'Social / Community',
  'AI / ML',
  'Gaming',
  'Real Estate',
  'Logistics',
  'Other',
] as const;

export const VisionForm: React.FC<VisionFormProps> = ({ onSubmit, initialVision }) => {
  const [projectName, setProjectName] = useState(initialVision?.projectName || '');
  const [description, setDescription] = useState(initialVision?.description || '');
  const [industry, setIndustry] = useState(initialVision?.industry || '');

  const isValid = projectName.trim().length > 0 && description.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSubmit({
      projectName: projectName.trim(),
      description: description.trim(),
      industry: industry || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-white">Describe Your Vision</h2>
        <p className="text-zinc-400 text-sm">
          Tell us about the product you want to build. The more detail, the better the PRD.
        </p>
      </div>

      {/* Project Name */}
      <div className="space-y-2">
        <label htmlFor="projectName" className="block text-sm font-medium text-zinc-300">
          Project Name <span className="text-red-400">*</span>
        </label>
        <input
          id="projectName"
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder="e.g., PayFlow, HealthSync, TaskForge"
          className={cn(
            'w-full px-4 py-3 rounded-xl',
            'bg-forge-input border border-white/[0.06]',
            'text-white placeholder:text-zinc-500',
            'focus:outline-none focus:ring-2 focus:ring-terminal-green/50 focus:border-terminal-green/50',
            'transition-all duration-200'
          )}
        />
      </div>

      {/* Industry */}
      <div className="space-y-2">
        <label htmlFor="industry" className="block text-sm font-medium text-zinc-300">
          Industry
        </label>
        <div className="flex flex-wrap gap-2">
          {INDUSTRY_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setIndustry(industry === opt ? '' : opt)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200',
                industry === opt
                  ? 'bg-terminal-green/15 border border-terminal-green/40 text-terminal-green'
                  : 'bg-forge-card/50 border border-white/[0.06] text-zinc-400 hover:border-white/[0.12]'
              )}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <label htmlFor="description" className="block text-sm font-medium text-zinc-300">
          Product Description <span className="text-red-400">*</span>
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe what your product does, who it's for, and the core problem it solves..."
          rows={5}
          className={cn(
            'w-full px-4 py-3 rounded-xl resize-none',
            'bg-forge-input border border-white/[0.06]',
            'text-white placeholder:text-zinc-500',
            'focus:outline-none focus:ring-2 focus:ring-terminal-green/50 focus:border-terminal-green/50',
            'transition-all duration-200'
          )}
        />
        <p className="text-xs text-zinc-500">
          {description.length}/500 characters
        </p>
      </div>

      {/* Submit */}
      <Button
        type="submit"
        disabled={!isValid}
        className={cn(
          'w-full py-3 rounded-xl font-medium transition-all duration-200',
          isValid
            ? 'bg-terminal-green hover:bg-[#33ff9f] text-forge-bg'
            : 'bg-forge-card text-zinc-500 cursor-not-allowed'
        )}
      >
        Continue to Tech Stack
      </Button>
    </form>
  );
};
