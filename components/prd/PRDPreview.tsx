
import React, { useState, useEffect, useMemo, memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '../ui/Button';
import { PRDVersion } from '../../types';
import { cn } from '../../utils/cn';
import '../../styles/markdown.css';

/** Mermaid library interface for diagram rendering */
interface MermaidAPI {
  render: (id: string, code: string) => Promise<{ svg: string }>;
  initialize: (config: Record<string, unknown>) => void;
}

declare global {
  interface Window {
    mermaid: MermaidAPI | undefined;
  }
}

interface PRDPreviewProps {
  content: string;
  history?: PRDVersion[];
  currentIndex?: number;
  onVersionChange?: (index: number) => void;
}

const MermaidChart = memo(({ code }: { code: string }) => {
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string>('');
  
  // Use useMemo to ensure the ID is stable across renders
  const chartId = useMemo(() => `mermaid-${Math.random().toString(36).substr(2, 9)}`, []);

  useEffect(() => {
    let isMounted = true;
    const render = async () => {
      if (window.mermaid && code) {
        try {
          // mermaid.render returns a promise in newer versions
          const { svg: renderedSvg } = await window.mermaid.render(chartId, code);
          if (isMounted) {
            setSvg(renderedSvg);
            setError('');
          }
        } catch (err) {
          console.error('Mermaid render error:', err);
          if (isMounted) {
            setError('Failed to render diagram. Syntax might be incomplete.');
          }
        }
      }
    };
    
    // Debounce rendering slightly to avoid flickering during fast updates
    const timeout = setTimeout(render, 150);
    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, [code, chartId]);

  if (error) return <div className="p-4 bg-red-900/10 border border-red-500/30 rounded-lg text-red-400 text-xs font-mono">{error}</div>;
  if (!svg) return <div className="h-24 flex items-center justify-center text-zinc-700 text-xs animate-pulse bg-forge-surface/30 rounded-xl font-mono">generating diagram...</div>;

  return (
    <div 
      className="mermaid-wrapper bg-forge-surface/50 p-6 rounded-xl border border-white/[0.06] my-6 overflow-x-auto flex justify-center shadow-inner" 
      dangerouslySetInnerHTML={{ __html: svg }} 
    />
  );
});

// Set display name for debugging
MermaidChart.displayName = 'MermaidChart';

export const PRDPreview: React.FC<PRDPreviewProps> = ({ 
  content, 
  history = [], 
  currentIndex = -1, 
  onVersionChange 
}) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);

  const downloadMarkdown = () => {
    try {
      const element = document.createElement("a");
      const file = new Blob([content], { type: 'text/markdown' });
      element.href = URL.createObjectURL(file);
      element.download = "PROJECT_PRD.md";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      setShowDownloadMenu(false);
    } catch (e) {
      console.error("Download failed", e);
    }
  };

  const downloadAsDoc = () => {
    try {
      const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>PRD Export</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; padding: 40px; }
        h1 { color: #1a1a1a; border-bottom: 2px solid #6366f1; padding-bottom: 10px; font-size: 28pt; }
        h2 { color: #2d3748; margin-top: 25px; border-bottom: 1px solid #e2e8f0; font-size: 18pt; }
        p { margin: 12pt 0; }
        table { border-collapse: collapse; width: 100%; margin: 20px 0; }
        th, td { border: 1px solid #cbd5e0; padding: 12px; text-align: left; }
        th { background-color: #f7fafc; font-weight: bold; }
        code { background: #edf2f7; padding: 2px 4px; border-radius: 4px; font-family: Consolas, monospace; font-size: 10pt; }
        pre { background: #f7fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; }
      </style>
      </head><body>`;
      const footer = "</body></html>";
      // Basic markdown to HTML-ish conversion for the Word Doc
      const simpleHtml = content
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/\n/g, '<br>');
        
      const sourceHTML = header + simpleHtml + footer;
      const file = new Blob(['\ufeff', sourceHTML], { type: 'application/msword' });
      const element = document.createElement("a");
      element.href = URL.createObjectURL(file);
      element.download = "PROJECT_PRD.doc";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      setShowDownloadMenu(false);
    } catch (e) {
      console.error("Doc export failed", e);
    }
  };

  return (
    <div className="flex flex-col h-full bg-forge-bg border-l border-white/[0.04]">
      <div className="p-3 border-b border-white/[0.04] flex flex-col md:flex-row items-center justify-between bg-forge-bg/80 backdrop-blur-md sticky top-0 gap-3 z-30">
        <div className="flex gap-1 bg-forge-surface p-1 rounded-lg border border-white/[0.06]">
          <button 
            onClick={() => setActiveTab('preview')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all font-mono ${activeTab === 'preview' ? 'bg-terminal-green/15 text-terminal-green shadow-sm border border-terminal-green/20' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            live_doc
          </button>
          <button 
            onClick={() => setActiveTab('code')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all font-mono ${activeTab === 'code' ? 'bg-terminal-green/15 text-terminal-green shadow-sm border border-terminal-green/20' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            markdown
          </button>
        </div>
        
        {history.length > 0 && onVersionChange && (
          <div className="flex items-center gap-2 bg-forge-surface p-1 rounded-lg border border-white/[0.06]">
            <button 
              className="p-1 hover:bg-forge-elevated rounded text-zinc-400 disabled:opacity-20 disabled:cursor-not-allowed" 
              onClick={() => onVersionChange(currentIndex - 1)} 
              disabled={currentIndex <= 0}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div className="flex flex-col items-center min-w-[100px] px-2">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold font-mono">version</span>
              <span className="text-xs font-bold text-terminal-green font-mono">{currentIndex + 1} / {history.length}</span>
            </div>
            <button 
              className="p-1 hover:bg-forge-elevated rounded text-zinc-400 disabled:opacity-20 disabled:cursor-not-allowed" 
              onClick={() => onVersionChange(currentIndex + 1)} 
              disabled={currentIndex >= history.length - 1}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        )}

        <div className="flex gap-2 relative">
          <Button variant="outline" size="sm" onClick={() => {
            navigator.clipboard.writeText(content);
            alert("Copied to clipboard!");
          }} disabled={!content} className="h-8 text-xs">Copy</Button>
          
          <div className="relative">
            <Button 
              variant="primary" 
              size="sm" 
              onClick={() => setShowDownloadMenu(!showDownloadMenu)} 
              disabled={!content} 
              className="h-8 bg-terminal-green hover:bg-[#33ff9f] text-forge-bg text-xs shadow-lg shadow-terminal-green/20"
            >
              Download <svg className="w-3 h-3 ml-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
            </Button>
            
            {showDownloadMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowDownloadMenu(false)}></div>
                <div className="absolute right-0 mt-2 w-52 bg-forge-card border border-white/[0.08] rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                  <button onClick={downloadMarkdown} className="w-full text-left px-4 py-3 text-sm text-zinc-300 hover:bg-forge-elevated flex items-center gap-3 font-mono">
                    <svg className="w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    Markdown (.md)
                  </button>
                  <button onClick={downloadAsDoc} className="w-full text-left px-4 py-3 text-sm text-zinc-300 hover:bg-forge-elevated border-t border-white/[0.06] flex items-center gap-3 font-mono">
                    <svg className="w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                    Word Document (.doc)
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-10 w-full bg-forge-bg custom-scrollbar">
        <div className="max-w-3xl mx-auto w-full">
          {!content ? (
            <div className="flex flex-col items-center justify-center h-[60vh] text-zinc-600 gap-6 animate-in fade-in duration-1000">
              <div className="w-20 h-20 rounded-3xl bg-forge-card border border-white/[0.06] flex items-center justify-center shadow-2xl">
                <span className="text-3xl font-mono text-terminal-green/40">{'{ }'}</span>
              </div>
              <div className="text-center space-y-2">
                <p className="text-lg font-medium text-zinc-400 font-display">Blueprint Empty</p>
                <p className="text-sm max-w-xs text-zinc-500 font-mono">// share your vision to generate your technical documentation</p>
              </div>
            </div>
          ) : activeTab === 'preview' ? (
            <div className="markdown-body prose prose-invert max-w-none">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...props }: React.HTMLAttributes<HTMLElement> & { node?: unknown }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const codeString = String(children).replace(/\n$/, '');
                    if (match && match[1] === 'mermaid') {
                      return <MermaidChart code={codeString} />;
                    }
                    return <code className={className} {...props}>{children}</code>;
                  }
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          ) : (
            <div className="relative group">
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => navigator.clipboard.writeText(content)}
                    className="bg-forge-card hover:bg-forge-elevated text-zinc-300 p-2 rounded-lg border border-white/[0.08]"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                </button>
              </div>
              <pre className="text-[13px] font-mono leading-relaxed text-zinc-400 bg-forge-surface p-8 rounded-2xl border border-white/[0.06] overflow-x-auto shadow-2xl">
                <code>{content}</code>
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
