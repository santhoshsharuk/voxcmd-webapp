import React, { useState } from 'react';
import { AgentWrapper } from '../ui/AgentWrapper';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { fetchNews } from '../../services/geminiService';
import type { NewsArticle } from '../../types';
import { VoiceInputButton } from '../ui/VoiceInputButton';

export const NewsAgent: React.FC = () => {
    const [topic, setTopic] = useState('latest technology');
    const [news, setNews] = useState<{ summary: string; articles: NewsArticle[] } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const getNews = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!topic.trim()) return;

        setIsLoading(true);
        setNews(null);
        const result = await fetchNews(topic);
        setNews(result);
        setIsLoading(false);
    };

    return (
        <AgentWrapper title="News Agent" description="Get the latest news summaries on any topic, powered by Google Search.">
            <form onSubmit={getNews} className="flex gap-2 mb-6">
                 <div className="relative flex-grow">
                    <Input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Enter a news topic..."
                        className="pr-12"
                    />
                    <VoiceInputButton onTranscript={setTopic} />
                </div>
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? 'Fetching...' : 'Get News'}
                </Button>
            </form>

            {isLoading && <LoadingSpinner />}

            {news && (
                <div>
                    <div className="bg-primary p-4 rounded-lg mb-6">
                        <h3 className="text-xl font-bold mb-2 text-white">AI Summary</h3>
                        <p className="text-text-main whitespace-pre-wrap">{news.summary}</p>
                    </div>
                    
                    <h3 className="text-xl font-bold mb-4 text-white">Sources</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {news.articles.map((article, index) => (
                            <a 
                                key={index} 
                                href={article.url} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="block bg-primary p-4 rounded-lg hover:bg-accent transition-colors"
                            >
                                <h4 className="font-bold text-highlight truncate">{article.title}</h4>
                                <p className="text-sm text-text-secondary mb-2">{article.publisher}</p>
                                {article.snippet && <p className="text-sm text-text-main line-clamp-2">{article.snippet}</p>}
                            </a>
                        ))}
                    </div>
                </div>
            )}
        </AgentWrapper>
    );
};