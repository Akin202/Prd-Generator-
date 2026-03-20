// ============================================================
// App.tsx — Layout-only shell consuming Zustand store
// All business logic lives in store + agent layer
// Scoped to a specific project via :projectId URL param
// ============================================================

import React, { useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChatInterface } from './components/chat/ChatInterface';
import { PRDPreview } from './components/prd/PRDPreview';
import { ProjectSidebar } from './components/sidebar/ProjectSidebar';
import { useAppStore } from './stores/useAppStore';
import { useAgent } from './hooks/useAgent';
import { useAuth } from './hooks/useAuth';
import type { Attachment } from './types';
import { cn } from './utils/cn';

const App: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  // ---- Auth ----
  const { user } = useAuth();

  // ---- Zustand Store (selective subscriptions) ----
  const projects = useAppStore((s) => s.projects);
  const activeProjectId = useAppStore((s) => s.activeProjectId);
  const messages = useAppStore((s) => s.messages);
  const prdContent = useAppStore((s) => s.prdContent);
  const prdHistory = useAppStore((s) => s.prdHistory);
  const currentVersionIndex = useAppStore((s) => s.currentVersionIndex);
  const currentPhase = useAppStore((s) => s.currentPhase);
  const questionCount = useAppStore((s) => s.questionCount);
  const isLoading = useAppStore((s) => s.isLoading);
  const isSidebarOpen = useAppStore((s) => s.isSidebarOpen);
  const isPrdOpen = useAppStore((s) => s.isPrdOpen);
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);
  const initialize = useAppStore((s) => s.initialize);
  const loadProject = useAppStore((s) => s.loadProject);
  const createNewProject = useAppStore((s) => s.createNewProject);
  const deleteProject = useAppStore((s) => s.deleteProject);
  const renameProject = useAppStore((s) => s.renameProject);
  const saveCurrentProject = useAppStore((s) => s.saveCurrentProject);
  const handleVersionChange = useAppStore((s) => s.handleVersionChange);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const togglePrd = useAppStore((s) => s.togglePrd);

  // ---- Agent Hook ----
  const { sendMessage, transcribeAudio, syncAgentFromStore } = useAgent();

  // ---- Sync auth user with store ----
  useEffect(() => {
    setCurrentUser(user);
  }, [user, setCurrentUser]);

  // ---- Initialize on mount ----
  useEffect(() => {
    document.body.classList.add('app-view');
    initialize();
    return () => {
      document.body.classList.remove('app-view');
    };
  }, [initialize]);

  // ---- Load specific project from URL param ----
  useEffect(() => {
    if (projectId && projectId !== activeProjectId) {
      loadProject(projectId);
    }
  }, [projectId, activeProjectId, loadProject]);

  // Sync agent whenever active project changes
  useEffect(() => {
    if (activeProjectId) {
      syncAgentFromStore();
    }
  }, [activeProjectId, syncAgentFromStore]);

  // ---- Body scroll lock when PRD open on mobile ----
  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1023px)');
    const applyLock = () => {
      if (isPrdOpen && mediaQuery.matches) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    };
    applyLock();
    mediaQuery.addEventListener('change', applyLock);
    return () => {
      mediaQuery.removeEventListener('change', applyLock);
      document.body.style.overflow = '';
    };
  }, [isPrdOpen]);

  // ---- Handlers ----
  const handleSelectProject = useCallback(
    (id: string) => {
      loadProject(id);
      navigate(`/app/${id}`);
    },
    [loadProject, navigate]
  );

  const handleCreateProject = useCallback(() => {
    createNewProject();
    // Navigate to the newly created project
    const newId = useAppStore.getState().activeProjectId;
    if (newId) {
      navigate(`/app/${newId}`);
    }
  }, [createNewProject, navigate]);

  const handleDeleteProject = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      deleteProject(id);
    },
    [deleteProject]
  );

  const handleSendMessage = useCallback(
    async (text: string, attachments: Attachment[]) => {
      await sendMessage(text, attachments);
    },
    [sendMessage]
  );

  const handleTranscribeAudio = useCallback(
    async (audioBlob: Blob): Promise<string> => {
      return transcribeAudio(audioBlob);
    },
    [transcribeAudio]
  );

  // ---- Render ----
  return (
    <div className="flex h-screen w-full bg-forge-bg text-[#e4e4e7] overflow-hidden">
      <ProjectSidebar
        isOpen={isSidebarOpen}
        onToggleSidebar={toggleSidebar}
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProject={handleSelectProject}
        onCreateProject={handleCreateProject}
        onDeleteProject={handleDeleteProject}
        onRenameProject={renameProject}
      />

      <main className="flex-1 flex overflow-hidden relative min-w-0">
        <div
          className={cn(
            'flex flex-col h-full bg-forge-surface transition-all duration-300',
            isPrdOpen ? 'flex-1 min-w-0' : 'w-full min-w-0'
          )}
        >
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            onTranscribeAudio={handleTranscribeAudio}
            isLoading={isLoading}
            onSaveSession={() => saveCurrentProject()}
            isSidebarOpen={isSidebarOpen}
            onToggleSidebar={toggleSidebar}
            isPrdOpen={isPrdOpen}
            onTogglePrd={togglePrd}
            currentPhase={currentPhase}
            questionCount={questionCount}
          />
        </div>

        {isPrdOpen && (
          <>
            {/* Mobile: backdrop (tap to close) */}
            <div
              className="fixed inset-0 bg-black/50 z-20 lg:hidden"
              onClick={togglePrd}
              aria-hidden="true"
            />
            <div
              className={cn(
                'flex flex-col h-full min-h-0 border-l border-white/[0.04] bg-forge-bg',
                'animate-in slide-in-from-right duration-300',
                'fixed inset-0 z-30 lg:relative lg:inset-auto lg:z-0',
                'lg:flex-shrink-0 lg:min-w-[500px] xl:min-w-[600px]'
              )}
            >
              <PRDPreview
                content={prdContent}
                history={prdHistory}
                currentIndex={currentVersionIndex}
                onVersionChange={handleVersionChange}
                onClose={togglePrd}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default App;
