
import React from 'react';
// Fix: Import AgentId from '../types' instead of '../constants'
import { AGENTS } from '../constants';
import type { AgentId } from '../types';

interface SidebarProps {
  activeAgentId: AgentId | 'welcome';
  setActiveAgentId: (id: AgentId | 'welcome') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeAgentId, setActiveAgentId }) => {
  return (
    <aside className="w-72 bg-secondary flex-shrink-0 p-6 flex flex-col">
      <div className="flex items-center mb-8">
        <div className="w-10 h-10 bg-highlight rounded-full flex items-center justify-center mr-3">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
        </div>
        <h1 className="text-xl font-bold text-white">AI Agent Hub</h1>
      </div>
      <nav className="flex-1 space-y-4 overflow-y-auto">
        {AGENTS.map((category) => (
          <div key={category.name}>
            <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider px-3 mb-2">{category.name}</h2>
            <ul className="space-y-1">
              {category.agents.map((agent) => (
                <li key={agent.id}>
                  <button
                    onClick={() => setActiveAgentId(agent.id)}
                    className={`w-full text-left flex items-center px-3 py-2.5 rounded-lg text-text-main group transition-all duration-200 ${activeAgentId === agent.id ? 'bg-accent text-white font-semibold' : 'hover:bg-accent/50'}`}
                  >
                    {agent.icon}
                    <span className="flex-1">{agent.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-6 text-center text-xs text-text-secondary">
        <p>&copy; {new Date().getFullYear()} AI Agent Hub</p>
        <p>Powered by Gemini</p>
      </div>
    </aside>
  );
};