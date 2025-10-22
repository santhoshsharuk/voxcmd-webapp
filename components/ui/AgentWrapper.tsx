
import React from 'react';

interface AgentWrapperProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export const AgentWrapper: React.FC<AgentWrapperProps> = ({ title, description, children }) => {
  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">{title}</h1>
        <p className="text-text-secondary">{description}</p>
      </div>
      <div className="flex-1 bg-secondary rounded-lg p-6 overflow-y-auto">
        {children}
      </div>
    </div>
  );
};
