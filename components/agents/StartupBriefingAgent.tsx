import React, { useState } from 'react';
import { AgentWrapper } from '../ui/AgentWrapper';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { generateText } from '../../services/geminiService';
import { VoiceInputButton } from '../ui/VoiceInputButton';

export const StartupBriefingAgent: React.FC = () => {
    const [topic, setTopic] = useState('AI');
    const [briefing, setBriefing] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const getBriefing = async () => {
        if (!topic) return;
        setIsLoading(true);
        setBriefing('');
        const prompt = `Generate a concise startup briefing about the latest trends, key players, and recent funding announcements in the '${topic}' sector. The briefing should be formatted in markdown and include sections for "Top Trends", "Companies to Watch", and "Recent Funding".`;
        const result = await generateText(prompt);
        setBriefing(result);
        setIsLoading(false);
    };

    return (
        <AgentWrapper title="Startup Briefing" description="Get AI-powered briefings on the startup ecosystem.">
            <div className="flex gap-2 mb-6">
                <div className="relative flex-grow">
                    <Input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Enter a topic, e.g., AI, Fintech, SaaS"
                        className="pr-12"
                    />
                    <VoiceInputButton onTranscript={setTopic} />
                </div>
                <Button onClick={getBriefing} disabled={isLoading}>
                    {isLoading ? 'Generating...' : 'Get Briefing'}
                </Button>
            </div>
            {isLoading && <LoadingSpinner />}
            {briefing && (
                <div className="prose prose-invert max-w-none bg-primary p-4 rounded-lg">
                    {briefing.split('\n').map((line, i) => {
                        if (line.startsWith('##')) {
                            return <h2 key={i} className="text-xl font-bold mt-4 mb-2 text-highlight">{line.replace('##', '')}</h2>
                        }
                        if (line.startsWith('*')) {
                            return <li key={i} className="ml-4 list-disc">{line.replace('*', '')}</li>
                        }
                        return <p key={i}>{line}</p>
                    })}
                </div>
            )}
        </AgentWrapper>
    );
};