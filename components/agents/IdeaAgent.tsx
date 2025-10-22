import React, { useState } from 'react';
import { AgentWrapper } from '../ui/AgentWrapper';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { generateText } from '../../services/geminiService';
import { VoiceInputButton } from '../ui/VoiceInputButton';

export const IdeaAgent: React.FC = () => {
    const [topic, setTopic] = useState('');
    const [ideas, setIdeas] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const getIdeas = async () => {
        if (!topic) return;
        setIsLoading(true);
        setIdeas('');
        const prompt = `Brainstorm 10 creative and innovative ideas related to the topic: "${topic}". For each idea, provide a brief, one-sentence description. Format the output as a numbered list.`;
        const result = await generateText(prompt);
        setIdeas(result);
        setIsLoading(false);
    };

    return (
        <AgentWrapper title="Idea Agent" description="Unleash your creativity. Let's brainstorm some brilliant ideas.">
            <div className="flex gap-2 mb-6">
                <div className="relative flex-grow">
                    <Input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Enter a topic to brainstorm..."
                        className="pr-12"
                    />
                    <VoiceInputButton onTranscript={setTopic} />
                </div>
                <Button onClick={getIdeas} disabled={isLoading}>
                    {isLoading ? 'Generating...' : 'Generate Ideas'}
                </Button>
            </div>
            {isLoading && <LoadingSpinner />}
            {ideas && (
                <div className="bg-primary p-4 rounded-lg">
                    <pre className="text-text-main whitespace-pre-wrap font-sans">{ideas}</pre>
                </div>
            )}
        </AgentWrapper>
    );
};