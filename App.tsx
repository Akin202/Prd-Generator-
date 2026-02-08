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
import { useAppStore } from './store/useAppStore';
import { useAgent } from './hooks/useAgent';
import { useAuth } from './hooks/useAuth';
import { cn } from './utils/cn';

const App: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  // ---- Auth ----
  const { user } = useAuth();

  // ---- Zustand Store ----
  const {
    projects,
    activeProjectId,
    messages,
    prdContent,
    prdHistory,
    currentVersionIndex,
    currentPhase,
    questionCount,
    isLoading,
    isSidebarOpen,
    isPrdOpen,
    setCurrentUser,
    initialize,
    loadProject,
    createNewProject,
    deleteProject,
    renameProject,
    saveCurrentProject,
    handleVersionChange,
    toggleSidebar,
    togglePrd,
  } = useAppStore();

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
    async (text: string, attachments: any[]) => {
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

      <main className="flex-1 flex overflow-hidden relative">
        <div
          className={cn(
            'flex flex-col h-full bg-forge-surface transition-all duration-300',
            isPrdOpen ? 'flex-1' : 'w-full'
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
          <div
            className={cn(
              'border-l border-white/[0.04] bg-forge-bg',
              'w-[450px] lg:w-[500px] xl:w-[700px]',
              'animate-in slide-in-from-right duration-300'
            )}
          >
            <PRDPreview
              content={prdContent}
              history={prdHistory}
              currentIndex={currentVersionIndex}
              onVersionChange={handleVersionChange}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
