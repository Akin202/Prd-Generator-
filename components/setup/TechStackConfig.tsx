// ============================================================
// TechStackConfig — Tech stack selection for new projects
// Step 2 of the new project setup flow
// ============================================================

import React, { useState } from 'react';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';
import type { TechStack } from '../../types';

interface TechStackConfigProps {
  onSubmit: (stack: TechStack) => void;
  onBack: () => void;
  initialStack?: TechStack;
}

interface StackOption {
  id: string;
  label: string;
  description: string;
  icon: string;
}

const FRONTEND_OPTIONS: StackOption[] = [
  { id: 'react', label: 'React', description: 'Component-based UI library', icon: '⚛️' },
  { id: 'next', label: 'Next.js', description: 'Full-stack React framework', icon: '▲' },
  { id: 'vue', label: 'Vue', description: 'Progressive JavaScript framework', icon: '💚' },
  { id: 'angular', label: 'Angular', description: 'Enterprise TypeScript framework', icon: '🅰️' },
  { id: 'svelte', label: 'Svelte', description: 'Compiled reactive framework', icon: '🔥' },
];

const BACKEND_OPTIONS: StackOption[] = [
  { id: 'firebase', label: 'Firebase', description: 'Google BaaS + serverless', icon: '🔥' },
  { id: 'supabase', label: 'Supabase', description: 'Open-source Firebase alternative', icon: '⚡' },
  { id: 'node', label: 'Node.js / Express', description: 'JavaScript runtime + framework', icon: '🟢' },
  { id: 'python', label: 'Python / FastAPI', description: 'High-performance async API', icon: '🐍' },
  { id: 'go', label: 'Go', description: 'Systems-level performance', icon: '🦫' },
];

const DATABASE_OPTIONS: StackOption[] = [
  { id: 'firestore', label: 'Firestore', description: 'NoSQL document database', icon: '📄' },
  { id: 'postgres', label: 'PostgreSQL', description: 'Relational ACID database', icon: '🐘' },
  { id: 'mysql', label: 'MySQL', description: 'Popular relational database', icon: '🐬' },
  { id: 'mongodb', label: 'MongoDB', description: 'NoSQL document store', icon: '🍃' },
];

function OptionCard({
  option,
  selected,
  onSelect,
}: {
  option: StackOption;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-200 w-full',
        selected
          ? 'bg-terminal-green/10 border border-terminal-green/30 ring-1 ring-terminal-green/20'
          : 'bg-forge-surface/40 border border-white/[0.06] hover:border-white/[0.12]'
      )}
    >
      <span className="text-xl">{option.icon}</span>
      <div>
        <p
          className={cn(
            'text-sm font-medium',
            selected ? 'text-terminal-green' : 'text-zinc-300'
          )}
        >
          {option.label}
        </p>
        <p className="text-xs text-zinc-500">{option.description}</p>
      </div>
    </button>
  );
}

export const TechStackConfig: React.FC<TechStackConfigProps> = ({
  onSubmit,
  onBack,
  initialStack,
}) => {
  const [frontend, setFrontend] = useState(initialStack?.frontend || '');
  const [backend, setBackend] = useState(initialStack?.backend || '');
  const [database, setDatabase] = useState(initialStack?.database || '');

  const isValid = frontend.length > 0 && backend.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSubmit({
      frontend,
      backend,
      database: database || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-white">Choose Your Tech Stack</h2>
        <p className="text-zinc-400 text-sm">
          This helps Architect Pro tailor the PRD with stack-specific architecture recommendations.
        </p>
      </div>

      {/* Frontend */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-zinc-300">
          Frontend <span className="text-red-400">*</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {FRONTEND_OPTIONS.map((opt) => (
            <OptionCard
              key={opt.id}
              option={opt}
              selected={frontend === opt.id}
              onSelect={() => setFrontend(opt.id)}
            />
          ))}
        </div>
      </div>

      {/* Backend */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-zinc-300">
          Backend <span className="text-red-400">*</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {BACKEND_OPTIONS.map((opt) => (
            <OptionCard
              key={opt.id}
              option={opt}
              selected={backend === opt.id}
              onSelect={() => setBackend(opt.id)}
            />
          ))}
        </div>
      </div>

      {/* Database */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-zinc-300">Database</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {DATABASE_OPTIONS.map((opt) => (
            <OptionCard
              key={opt.id}
              option={opt}
              selected={database === opt.id}
              onSelect={() => setDatabase(database === opt.id ? '' : opt.id)}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3 rounded-xl text-sm font-medium text-zinc-400 bg-forge-card/50 border border-white/[0.06] hover:bg-forge-card transition-all duration-200"
        >
          Back
        </button>
        <Button
          type="submit"
          disabled={!isValid}
          className={cn(
            'flex-1 py-3 rounded-xl font-medium transition-all duration-200',
            isValid
              ? 'bg-terminal-green hover:bg-[#33ff9f] text-forge-bg'
              : 'bg-forge-card text-zinc-500 cursor-not-allowed'
          )}
        >
          Start Discovery Chat
        </Button>
      </div>
    </form>
  );
};
