import React, { useState, useEffect } from 'react';
import type { Agent } from '../../types';
import { AgentWrapper } from '../ui/AgentWrapper';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { generateText } from '../../services/geminiService';
import { VoiceInputButton } from '../ui/VoiceInputButton';

interface ContentGeneratorAgentProps {
  agent: Agent;
}

export const ContentGeneratorAgent: React.FC<ContentGeneratorAgentProps> = ({ agent }) => {
    const [topic, setTopic] = useState('');
    const [content, setContent] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // Reset state when agent changes
        setTopic('');
        setContent('');
    }, [agent.id]);

    const generateContent = async () => {
        if (!topic) return;
        setIsLoading(true);
        setContent('');
        const result = await generateText(topic, agent.systemInstruction);
        setContent(result);
        setIsLoading(false);
    };

    return (
        <AgentWrapper title={agent.name} description={agent.description}>
            <div className="flex flex-col h-full">
                <div className="mb-4">
                    <label htmlFor="topic" className="block text-sm font-medium text-text-secondary mb-2">
                        What is the topic for your content?
                    </label>
                    <div className="relative">
                        <textarea
                            id="topic"
                            rows={3}
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="e.g., The future of renewable energy..."
                            className="w-full bg-primary border border-accent rounded-md px-3 py-2 text-text-main placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-highlight focus:border-transparent transition-colors pr-12"
                        />
                        <VoiceInputButton onTranscript={setTopic} className="top-3 translate-y-0" />
                    </div>
                </div>
                <Button onClick={generateContent} disabled={isLoading || !topic} className="self-start">
                    {isLoading ? 'Generating...' : 'Generate Content'}
                </Button>
                
                <div className="mt-6 flex-1 overflow-y-auto">
                    {isLoading && <LoadingSpinner />}
                    {content && (
                        <div className="bg-primary p-4 rounded-lg">
                            <h3 className="text-lg font-semibold text-white mb-2">Generated Content</h3>
                            <pre className="text-text-main whitespace-pre-wrap font-sans">{content}</pre>
                        </div>
                    )}
                </div>
            </div>
        </AgentWrapper>
    );
};