import { motion, useReducedMotion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { cn } from '../../utils/cn';

const FRAGMENTS: { id: string; title: string; lines: string[] }[] = [
  {
    id: 'goals',
    title: 'Product goals',
    lines: ['## Goals', '- Ship an MVP in 8 weeks', '- < 200ms p95 API latency', '- SOC2-aligned auth story'],
  },
  {
    id: 'story',
    title: 'User story',
    lines: [
      '### Discovery',
      'As a PM, I want the agent to ask structured follow-ups',
      'so that the PRD captures edge cases before engineering starts.',
    ],
  },
  {
    id: 'api',
    title: 'API sketch',
    lines: [
      '| Method | Path | Notes |',
      '| POST | /v1/sessions | idempotent create |',
      '| GET | /v1/prd/:id | ETag supported |',
    ],
  },
  {
    id: 'diagram',
    title: 'Diagrams',
    lines: ['```mermaid', 'flowchart LR', '  A[Vision] --> B[Discovery]', '  B --> C[PRD + diagrams]', '```'],
  },
];

export function PrdScrollStrip() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="prd-strip"
      aria-labelledby="prd-strip-heading"
      className="py-20 px-6 lg:px-8 relative border-y border-white/[0.05] bg-gradient-to-b from-forge-bg via-[#0c0d12] to-forge-bg"
    >
      <div className="max-w-5xl mx-auto relative z-[1]">
        <div className="text-center mb-14">
          <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">&gt;_ spec_cards</span>
          <h2 id="prd-strip-heading" className="text-3xl md:text-4xl font-bold font-display mt-3 text-zinc-100">
            Your PRD pieces land as you scroll
          </h2>
          <p className="text-zinc-500 text-sm mt-2 max-w-xl mx-auto">
            Paper-style fragments—goals, stories, tables, diagrams—like stickers on a workshop desk.
          </p>
        </div>

        <div className="flex flex-col gap-8 md:gap-10">
          {FRAGMENTS.map((frag, index) => (
            <motion.article
              key={frag.id}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-12% 0px' }}
              transition={{
                duration: reduceMotion ? 0.2 : 0.45,
                delay: reduceMotion ? 0 : index * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative"
            >
              <div
                className={cn(
                  'rounded-2xl border p-6 md:p-8 shadow-lg',
                  'bg-[#f4f1ea]/[0.97] text-zinc-900 border-[#e2ddd4]',
                )}
                style={{
                  boxShadow:
                    '0 1px 0 rgba(255,255,255,0.65) inset, 0 12px 32px rgba(0,0,0,0.25)',
                }}
              >
                <div className="flex items-center gap-2 mb-4 text-zinc-600">
                  <FileText className="w-4 h-4 shrink-0" aria-hidden />
                  <span className="text-xs font-mono uppercase tracking-wide">{frag.title}</span>
                </div>
                <pre className="font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-zinc-800 m-0">
                  {frag.lines.join('\n')}
                </pre>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
