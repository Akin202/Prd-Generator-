import React, { useCallback } from 'react';
import { Outlet, useNavigate, useLocation, useParams } from 'react-router-dom';
import { Settings, LogOut, Search, ChevronRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useAppStore } from '../../stores/useAppStore';
import { cn } from '../../utils/cn';

export const AppShell: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { projectId } = useParams();
  const { user, logout } = useAuth();
  const projects = useAppStore((s) => s.projects);

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/');
  }, [logout, navigate]);

  // Build breadcrumbs
  const breadcrumbs = React.useMemo(() => {
    const crumbs: { label: string; path?: string }[] = [];

    if (location.pathname === '/app') {
      crumbs.push({ label: 'Dashboard' });
    } else if (location.pathname === '/app/settings') {
      crumbs.push({ label: 'Dashboard', path: '/app' });
      crumbs.push({ label: 'Settings' });
    } else if (projectId) {
      crumbs.push({ label: 'Dashboard', path: '/app' });
      const project = projects.find((p) => p.id === projectId);
      crumbs.push({ label: project?.name || 'Project' });
    }

    return crumbs;
  }, [location.pathname, projectId, projects]);

  // Don't render the shell nav for workspace (it has its own layout)
  const isWorkspace = !!projectId;

  if (isWorkspace) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen bg-forge-bg text-white">
      {/* Top Navigation */}
      <nav className="sticky top-0 z-50 bg-forge-bg/80 backdrop-blur-2xl border-b border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-3 flex items-center justify-between">
          {/* Left: Logo + Breadcrumbs */}
          <div className="flex items-center gap-4">
            <div
              className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => navigate('/app')}
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-terminal-green to-terminal-cyan flex items-center justify-center shadow-lg shadow-terminal-green/20">
                <span className="text-forge-bg font-mono font-bold text-sm">{'{ }'}</span>
              </div>
              <span className="text-lg font-bold font-display bg-gradient-to-r from-terminal-green to-terminal-cyan bg-clip-text text-transparent hidden sm:block">
                Architect Pro
              </span>
            </div>

            {/* Breadcrumbs */}
            {breadcrumbs.length > 0 && (
              <div className="hidden md:flex items-center gap-1.5 ml-2 text-sm font-mono">
                {breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && <ChevronRight className="w-3 h-3 text-zinc-600" />}
                    {crumb.path ? (
                      <button
                        onClick={() => navigate(crumb.path!)}
                        className="text-zinc-500 hover:text-terminal-green transition-colors"
                      >
                        {crumb.label}
                      </button>
                    ) : (
                      <span className="text-zinc-300">{crumb.label}</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {/* Search placeholder */}
            <button
              className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/[0.03] border border-white/[0.06] rounded-lg text-zinc-500 text-xs font-mono hover:border-terminal-green/20 transition-colors"
              onClick={() => {}}
              aria-label="Search projects"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search...</span>
              <kbd className="ml-4 px-1.5 py-0.5 bg-white/[0.04] rounded text-[10px] border border-white/[0.06]">
                Cmd+K
              </kbd>
            </button>

            <button
              onClick={() => navigate('/app/settings')}
              className="p-2 text-zinc-500 hover:text-terminal-green hover:bg-white/[0.04] rounded-lg transition-all"
              aria-label="Settings"
            >
              <Settings className="w-4.5 h-4.5" />
            </button>

            {user && (
              <div className="flex items-center gap-2 pl-2 border-l border-white/[0.06]">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-terminal-green/80 to-terminal-cyan/80 flex items-center justify-center text-[11px] font-bold text-forge-bg">
                  {user.displayName?.[0] || user.email?.[0] || '?'}
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-zinc-600 hover:text-terminal-red hover:bg-terminal-red/10 rounded-lg transition-all"
                  aria-label="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <Outlet />
    </div>
  );
};
