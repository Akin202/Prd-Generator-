import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { decodePRD } from '../utils/shareUtils';
import '../styles/markdown.css';

const SharedPRDPage: React.FC = () => {
  const { encoded } = useParams<{ encoded: string }>();
  const content = encoded ? decodePRD(encoded) : '';

  if (!content) {
    return (
      <div className="min-h-screen bg-forge-bg flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-zinc-400 font-display text-lg">This shared PRD link is invalid or expired.</p>
          <Link to="/" className="text-terminal-green hover:underline font-mono text-sm">
            Go to Architect Pro
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-forge-bg">
      <header className="sticky top-0 z-10 border-b border-white/[0.04] bg-forge-bg/80 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-6 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-terminal-green font-display font-bold text-sm">
            <span className="text-lg">&#9670;</span> Architect Pro
          </Link>
          <span className="text-zinc-600 font-mono text-xs">shared blueprint</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <div className="markdown-body prose prose-invert max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {content}
          </ReactMarkdown>
        </div>
      </main>

      <footer className="border-t border-white/[0.04] py-6 text-center">
        <p className="text-zinc-600 font-mono text-xs">
          Generated with{' '}
          <Link to="/" className="text-terminal-green hover:underline">Architect Pro</Link>
        </p>
      </footer>
    </div>
  );
};

export default SharedPRDPage;
