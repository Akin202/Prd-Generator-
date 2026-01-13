
import React, { useState, useEffect, useRef } from 'react';
import { ChatInterface } from './components/ChatInterface';
import { PRDPreview } from './components/PRDPreview';
import { ProjectSidebar } from './components/ProjectSidebar';
import { GeminiService, Attachment, ConversationPhase } from './services/geminiService';
import { Message, Role, PRDVersion, ProjectMetadata, ProjectData } from './types';

const App: React.FC = () => {
  const [projects, setProjects] = useState<ProjectMetadata[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isPrdOpen, setIsPrdOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [prdContent, setPrdContent] = useState<string>('');
  const [prdHistory, setPrdHistory] = useState<PRDVersion[]>([]);
  const [currentVersionIndex, setCurrentVersionIndex] = useState<number>(-1);
  const [currentPhase, setCurrentPhase] = useState<ConversationPhase>('discovery');
  const [questionCount, setQuestionCount] = useState<number>(0);
  const geminiRef = useRef<GeminiService | null>(null);

  useEffect(() => {
    geminiRef.current = new GeminiService();
    initializeData();
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, []);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const initializeData = () => {
    try {
      const projectsJson = localStorage.getItem('architect_projects');
      let projectList: ProjectMetadata[] = projectsJson ? JSON.parse(projectsJson) : [];
      setProjects(projectList);
      if (projectList.length > 0) loadProject(projectList[0].id);
      else createNewProject();
    } catch (e) { console.error("Data init error", e); }
  };

  const createNewProject = () => {
    const newId = generateId();
    const newProject: ProjectMetadata = {
      id: newId,
      name: "New Technical Audit",
      lastModified: new Date().toISOString(),
      preview: "Start chatting to build blueprint..."
    };
    const initialData: ProjectData = {
      messages: [{ role: Role.AGENT, content: "Greetings. I'm Architect Pro. I specialize in generating high-fidelity technical PRDs that bridge the gap between product vision and engineering execution.\n\nI will guide you through a strict 10-question discovery process—interrogating your API specifications, security model, infrastructure requirements, and edge case strategies. Tell me about the system you want to build." }],
      prdContent: '',
      prdHistory: [],
      history: [],
      phase: 'discovery',
      metadata: { completedSections: [], questionCount: 0 }
    };
    localStorage.setItem(`architect_project_${newId}`, JSON.stringify(initialData));
    const updatedProjects = [newProject, ...projects];
    setProjects(updatedProjects);
    localStorage.setItem('architect_projects', JSON.stringify(updatedProjects));
    loadProject(newId);
  };

  const loadProject = (id: string) => {
    try {
      const dataJson = localStorage.getItem(`architect_project_${id}`);
      if (dataJson) {
        const data: ProjectData = JSON.parse(dataJson);
        setActiveProjectId(id);
        setMessages(data.messages || []);
        setPrdContent(data.prdContent || '');
        setPrdHistory(data.prdHistory || []);
        setCurrentVersionIndex(data.prdHistory?.length ? data.prdHistory.length - 1 : -1);
        const phase = (data.phase as ConversationPhase) || 'discovery';
        const qCount = data.metadata?.questionCount || 0;
        setCurrentPhase(phase);
        setQuestionCount(qCount);
        if (geminiRef.current) {
          geminiRef.current.setHistory(data.history || []);
          geminiRef.current.setPhase(phase);
          geminiRef.current.updatePRDMetadata(data.metadata || { completedSections: [], questionCount: qCount });
        }
        if (data.prdContent) setIsPrdOpen(true);
      }
    } catch (e) { console.error("Load project error", e); }
  };

  const saveCurrentProject = (newMessages?: Message[], newPrdContent?: string, newPrdHistory?: PRDVersion[]) => {
    if (!activeProjectId || !geminiRef.current) return;
    const msgs = newMessages || messages;
    const content = newPrdContent !== undefined ? newPrdContent : prdContent;
    const history = newPrdHistory || prdHistory;
    const phase = geminiRef.current.getPhase();
    const metadata = geminiRef.current.getPRDMetadata();
    
    setCurrentPhase(phase);
    setQuestionCount(metadata.questionCount);

    let projectName = projects.find(p => p.id === activeProjectId)?.name || "New Technical Audit";
    if ((projectName === "New Technical Audit" || projectName === "New Project") && msgs.length > 2) {
      const userMsg = msgs.find(m => m.role === Role.USER)?.content;
      if (userMsg) projectName = userMsg.slice(0, 30) + (userMsg.length > 30 ? '...' : '');
    }
    const projectData: ProjectData = { 
      messages: msgs, prdContent: content, prdHistory: history, 
      history: geminiRef.current.getHistory(), phase: phase,
      metadata: metadata
    };
    localStorage.setItem(`architect_project_${activeProjectId}`, JSON.stringify(projectData));
    const updatedProjects = projects.map(p => p.id === activeProjectId ? { ...p, name: projectName, lastModified: new Date().toISOString() } : p);
    setProjects(updatedProjects);
    localStorage.setItem('architect_projects', JSON.stringify(updatedProjects));
  };

  const handleSendMessage = async (text: string, attachments: Attachment[]) => {
    if (!geminiRef.current) return;
    setIsLoading(true);
    const userMsg: Message = { role: Role.USER, content: text + (attachments.length ? `\n[Attached ${attachments.length} files]` : '') };
    const newMessages = [...messages, userMsg];
    setMessages([...newMessages, { role: Role.AGENT, content: "" }]);

    try {
      let fullResponse = "";
      const stream = geminiRef.current.sendMessageStream(text, attachments);
      for await (const chunk of stream) {
        if (!chunk.isComplete) {
          fullResponse += chunk.text;
          setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1].content = fullResponse;
            return updated;
          });
        }
      }

      const prdMatch = /\[START_PRD\]([\s\S]*?)\[END_PRD\]/.exec(fullResponse);
      const metadata = geminiRef.current.getPRDMetadata();
      setCurrentPhase(geminiRef.current.getPhase());
      setQuestionCount(metadata.questionCount);

      if (prdMatch) {
        const prdText = prdMatch[1].trim();
        const cleanMsg = fullResponse.replace(/\[START_PRD\][\s\S]*?\[END_PRD\]/, "I've synthesized our discovery session into this high-fidelity technical blueprint. You can review the API specs, infrastructure plan, and roadmap in the side panel.").trim();
        const newVersion: PRDVersion = { content: prdText, timestamp: new Date().toISOString() };
        const updatedHistory = [...prdHistory, newVersion];
        setPrdHistory(updatedHistory);
        setCurrentVersionIndex(updatedHistory.length - 1);
        setPrdContent(prdText);
        const finalMessages = [...newMessages, { role: Role.AGENT, content: cleanMsg }];
        setMessages(finalMessages);
        saveCurrentProject(finalMessages, prdText, updatedHistory);
        setIsPrdOpen(true);
      } else {
        saveCurrentProject([...newMessages, { role: Role.AGENT, content: fullResponse }]);
      }
    } catch (error) { console.error("Chat error", error); } finally { setIsLoading(false); }
  };

  return (
    <div className="flex h-screen w-full bg-[#0d0d0d] text-[#ececec] overflow-hidden">
      <ProjectSidebar 
        isOpen={isSidebarOpen} projects={projects} activeProjectId={activeProjectId} 
        onSelectProject={loadProject} onCreateProject={createNewProject} 
        onDeleteProject={(id, e) => {
          e.stopPropagation();
          const updated = projects.filter(p => p.id !== id);
          setProjects(updated);
          localStorage.setItem('architect_projects', JSON.stringify(updated));
          localStorage.removeItem(`architect_project_${id}`);
          if (activeProjectId === id) updated.length ? loadProject(updated[0].id) : createNewProject();
        }} 
        onRenameProject={(id, name) => {
          const updated = projects.map(p => p.id === id ? { ...p, name } : p);
          setProjects(updated);
          localStorage.setItem('architect_projects', JSON.stringify(updated));
        }}
      />
      
      <main className="flex-1 flex overflow-hidden relative">
        <div className={`flex flex-col h-full bg-[#212121] transition-all duration-300 ${isPrdOpen ? 'flex-1' : 'w-full'}`}>
          <ChatInterface 
            messages={messages} onSendMessage={handleSendMessage} 
            // Explicitly typing b as Blob to resolve unknown type mismatch error
            onTranscribeAudio={async (b: Blob) => {
              const base64 = await new Promise<string>(r => { const rd = new FileReader(); rd.onloadend = () => r((rd.result as string).split(',')[1]); rd.readAsDataURL(b); });
              return geminiRef.current?.transcribeAudio(base64, b.type) || "";
            }}
            isLoading={isLoading} onSaveSession={() => saveCurrentProject()}
            isSidebarOpen={isSidebarOpen} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            isPrdOpen={isPrdOpen} onTogglePrd={() => setIsPrdOpen(!isPrdOpen)}
            currentPhase={currentPhase}
            questionCount={questionCount}
          />
        </div>

        {isPrdOpen && (
          <div className="w-[450px] lg:w-[500px] xl:w-[700px] border-l border-zinc-800 bg-[#0d0d0f] animate-in slide-in-from-right duration-300">
            <PRDPreview 
              content={prdContent} history={prdHistory} currentIndex={currentVersionIndex} 
              onVersionChange={(i) => { setCurrentVersionIndex(i); setPrdContent(prdHistory[i].content); }} 
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
