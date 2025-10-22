import type React from 'react';

export type AgentId = 
  | 'todo' | 'assistant' | 'calendar' | 'alarm' | 'focus'
  | 'idea' | 'storyteller' | 'poet' | 'songwriter'
  | 'startup-briefing' | 'news' | 'academic-writer' | 'code-writer'
  | 'mood-tracker';


export interface Agent {
  id: AgentId;
  name: string;
  description: string;
  // Fix: Use React.ReactElement to avoid JSX namespace error in a .ts file
  icon: React.ReactElement;
  systemInstruction?: string;
}

export interface AgentCategory {
  name: string;
  agents: Agent[];
}

export interface MoodEntry {
  id: string;
  mood: 'happy' | 'neutral' | 'sad' | 'excited' | 'stressed';
  timestamp: string;
}

export interface NewsArticle {
  url: string;
  title: string;
  publisher: string;
  snippet?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
}

export interface Alarm {
  id: string;
  time: string;
  label: string;
  enabled: boolean;
}

export interface Reminder {
    id: string;
    text: string;
    time: string;
    completed: boolean;
}

export interface TodoItem {
    id:string;
    text: string;
    completed: boolean;
}