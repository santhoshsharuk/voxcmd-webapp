import React, { useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import useLocalStorage from './hooks/useLocalStorage';
import { AgentId, Agent } from './types';
import { AGENTS } from './constants';
import { TodoAgent } from './components/agents/TodoAgent';
import { AssistantAgent } from './components/agents/ReminderAgent';
import { CalendarAgent } from './components/agents/CalendarAgent';
import { AlarmAgent } from './components/agents/AlarmAgent';
import { FocusAgent } from './components/agents/FocusAgent';
import { IdeaAgent } from './components/agents/IdeaAgent';
import { ContentGeneratorAgent } from './components/agents/ContentGeneratorAgent';
import { StartupBriefingAgent } from './components/agents/StartupBriefingAgent';
import { NewsAgent } from './components/agents/NewsAgent';
import { MoodTrackerAgent } from './components/agents/MoodTrackerAgent';

// Flatten agents for easy lookup
const ALL_AGENTS = AGENTS.flatMap(category => category.agents);

const AgentComponentMap: Record<AgentId, React.FC<any>> = {
  'assistant': AssistantAgent,
  'todo': TodoAgent,
  'calendar': CalendarAgent,
  'alarm': AlarmAgent,
  'focus': FocusAgent,
  'idea': IdeaAgent,
  'storyteller': ContentGeneratorAgent,
  'poet': ContentGeneratorAgent,
  'songwriter': ContentGeneratorAgent,
  'startup-briefing': StartupBriefingAgent,
  'news': NewsAgent,
  'academic-writer': ContentGeneratorAgent,
  'code-writer': ContentGeneratorAgent,
  'mood-tracker': MoodTrackerAgent,
};

function App() {
  // Fix: Changed type to allow 'welcome' for activeAgentId to match Sidebar's prop type
  const [activeAgentId, setActiveAgentId] = useLocalStorage<AgentId | 'welcome'>('activeAgentId', 'assistant');

  const activeAgent: Agent | undefined = useMemo(() => {
    return ALL_AGENTS.find(agent => agent.id === activeAgentId);
  }, [activeAgentId]);

  const ActiveComponent = activeAgent ? AgentComponentMap[activeAgent.id] : null;

  return (
    <div className="flex h-screen bg-primary text-text-main font-sans">
      <Sidebar activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />
      <main className="flex-1 p-8 overflow-y-auto">
        {ActiveComponent && activeAgent && <ActiveComponent agent={activeAgent} setActiveAgentId={setActiveAgentId} />}
      </main>
    </div>
  );
}

export default App;