
import React, { useState } from 'react';
import type { MoodEntry } from '../../types';
import useLocalStorage from '../../hooks/useLocalStorage';
import { AgentWrapper } from '../ui/AgentWrapper';
import { Button } from '../ui/Button';

type Mood = 'happy' | 'neutral' | 'sad' | 'excited' | 'stressed';

const moodOptions: { mood: Mood, emoji: string, color: string }[] = [
    { mood: 'happy', emoji: '😊', color: 'bg-green-500' },
    { mood: 'excited', emoji: '🤩', color: 'bg-yellow-400' },
    { mood: 'neutral', emoji: '😐', color: 'bg-blue-500' },
    { mood: 'sad', emoji: '😢', color: 'bg-gray-500' },
    { mood: 'stressed', emoji: '😫', color: 'bg-red-500' },
];

export const MoodTrackerAgent: React.FC = () => {
    const [moods, setMoods] = useLocalStorage<MoodEntry[]>('moods', []);
    const [selectedMood, setSelectedMood] = useState<Mood | null>(null);

    const logMood = () => {
        if (!selectedMood) return;
        const newEntry: MoodEntry = {
            id: new Date().toISOString(),
            mood: selectedMood,
            timestamp: new Date().toISOString(),
        };
        setMoods([newEntry, ...moods]);
        setSelectedMood(null);
    };

    return (
        <AgentWrapper title="Mood Tracker" description="Check in with yourself. How are you feeling today?">
            <div className="mb-8 text-center">
                <h3 className="text-lg font-semibold text-white mb-4">Select your current mood</h3>
                <div className="flex justify-center gap-4 mb-4">
                    {moodOptions.map(({ mood, emoji }) => (
                        <button 
                            key={mood}
                            onClick={() => setSelectedMood(mood)}
                            className={`p-4 text-4xl rounded-full transition-all duration-200 ${selectedMood === mood ? 'ring-4 ring-highlight scale-110' : 'hover:scale-110'}`}
                        >
                            {emoji}
                        </button>
                    ))}
                </div>
                <Button onClick={logMood} disabled={!selectedMood}>Log Mood</Button>
            </div>

            <div>
                <h3 className="text-lg font-semibold text-white mb-4">Your Mood History</h3>
                <div className="space-y-3">
                    {moods.length > 0 ? moods.slice(0, 7).map(entry => {
                        const moodInfo = moodOptions.find(m => m.mood === entry.mood);
                        return (
                            <div key={entry.id} className="flex items-center bg-primary p-3 rounded-lg">
                                <span className="text-2xl mr-4">{moodInfo?.emoji}</span>
                                <div className="flex-1">
                                    <span className="font-semibold capitalize text-text-main">{entry.mood}</span>
                                    <p className="text-xs text-text-secondary">{new Date(entry.timestamp).toLocaleString()}</p>
                                </div>
                            </div>
                        );
                    }) : <p className="text-center text-text-secondary">No mood entries yet. Log your mood to see your history.</p>}
                </div>
            </div>
        </AgentWrapper>
    );
};
