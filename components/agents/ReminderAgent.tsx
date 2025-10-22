import React, { useState, useEffect, useRef } from 'react';
import { AgentWrapper } from '../ui/AgentWrapper';
import { analyzeUniversalCommand } from '../../services/geminiService';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import type { Agent, AgentId, TodoItem, CalendarEvent, Alarm, MoodEntry } from '../../types';
import { Button } from '../ui/Button';

interface AssistantAgentProps {
    agent: Agent;
    setActiveAgentId: (id: AgentId) => void;
}

type Feedback = {
    message: string;
    agentId?: AgentId;
}

export const AssistantAgent: React.FC<AssistantAgentProps> = ({ agent, setActiveAgentId }) => {
    const [isListening, setIsListening] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [feedback, setFeedback] = useState<Feedback[]>([]);
    const [transcript, setTranscript] = useState('');
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onerror = (event: any) => {
            console.error('Speech recognition error', event.error);
            setIsListening(false);
        };
        
        recognition.onresult = (event: any) => {
            let finalTranscript = '';
            for (let i = 0; i < event.results.length; i++) {
                finalTranscript += event.results[i][0].transcript;
            }
            setTranscript(finalTranscript);

            if (event.results[0].isFinal) {
                processCommand(finalTranscript);
            }
        };
        recognitionRef.current = recognition;
    }, []);

    const processCommand = async (command: string) => {
        if (!command.trim()) return;
        setIsLoading(true);
        setFeedback([]);
        
        const functionCalls = await analyzeUniversalCommand(command);
        const newFeedback: Feedback[] = [];

        if (functionCalls.length === 0) {
            newFeedback.push({ message: "Sorry, I didn't understand that. Could you try again?" });
        } else {
            functionCalls.forEach(call => {
                const args = call.args;
                switch (call.name) {
                    case 'addTodo':
                        const todos: TodoItem[] = JSON.parse(localStorage.getItem('todos') || '[]');
                        // Fix: Cast args.task to string to satisfy TodoItem type
                        const newTodo: TodoItem = { id: new Date().toISOString(), text: args.task as string, completed: false };
                        localStorage.setItem('todos', JSON.stringify([newTodo, ...todos]));
                        newFeedback.push({ message: `Added "${args.task}" to your to-do list.`, agentId: 'todo' });
                        break;
                    case 'createCalendarEvent':
                        const events: CalendarEvent[] = JSON.parse(localStorage.getItem('calendar_events') || '[]');
                        // Fix: Cast args to the correct shape to satisfy CalendarEvent type
                        const newEvent: CalendarEvent = { id: new Date().toISOString(), ...(args as { title: string; date: string; startTime: string; endTime: string }) };
                        localStorage.setItem('calendar_events', JSON.stringify([...events, newEvent]));
                        newFeedback.push({ message: `Scheduled "${args.title}" on ${args.date}.`, agentId: 'calendar' });
                        break;
                    case 'setAlarm':
                        const alarms: Alarm[] = JSON.parse(localStorage.getItem('alarms') || '[]');
                        // Fix: Cast args to the correct shape to satisfy Alarm type
                        const newAlarm: Alarm = { id: new Date().toISOString(), enabled: true, ...(args as { time: string; label: string }) };
                        localStorage.setItem('alarms', JSON.stringify([...alarms, newAlarm]));
                        newFeedback.push({ message: `Set an alarm for ${args.time} with label "${args.label}".`, agentId: 'alarm' });
                        break;
                    case 'startFocusSession':
                        localStorage.setItem('focus_session_command', JSON.stringify({ duration: args.duration, start: Date.now() }));
                        newFeedback.push({ message: `Starting a ${args.duration}-minute focus session.`, agentId: 'focus' });
                        break;
                    case 'trackMood':
                         const moods: MoodEntry[] = JSON.parse(localStorage.getItem('moods') || '[]');
                         // Fix: Cast args.mood to the expected union type
                         const newMood: MoodEntry = { id: new Date().toISOString(), mood: args.mood as MoodEntry['mood'], timestamp: new Date().toISOString() };
                         localStorage.setItem('moods', JSON.stringify([newMood, ...moods]));
                         newFeedback.push({ message: `Logged your mood as: ${args.mood}.`, agentId: 'mood-tracker' });
                         break;
                }
            });
        }

        setFeedback(newFeedback);
        setIsLoading(false);
        setTranscript('');
    };

    const handleListen = () => {
        if (isListening) {
            recognitionRef.current?.stop();
        } else {
            setFeedback([]);
            setTranscript('');
            recognitionRef.current?.start();
        }
    };

    return (
        <AgentWrapper title={agent.name} description={agent.description}>
            <div className="flex flex-col items-center justify-center h-full text-center">
                <p className="text-lg text-text-secondary mb-6">Tap the button and tell me what you need.</p>
                <button
                    onClick={handleListen}
                    className={`relative w-40 h-40 rounded-full flex items-center justify-center transition-all duration-300 focus:outline-none ${
                        isListening ? 'bg-red-500 scale-110' : 'bg-highlight'
                    }`}
                >
                    {isListening && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>}
                    <svg className="w-20 h-20 text-white" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.49 6-3.31 6-6.72h-1.7z"></path></svg>
                </button>

                <div className="mt-8 min-h-[12rem] w-full max-w-2xl">
                    {isLoading && <LoadingSpinner />}
                    {!isLoading && transcript && <p className="text-xl text-text-main italic">"{transcript}"</p>}
                    
                    {!isLoading && feedback.length > 0 && (
                        <div className="mt-4 space-y-3 text-left bg-secondary p-4 rounded-lg">
                             <h3 className="font-semibold text-white">Actions Taken:</h3>
                            {feedback.map((item, index) => (
                                <div key={index} className="flex items-center justify-between bg-primary p-2 rounded">
                                    <p className="text-text-main">{item.message}</p>
                                    {item.agentId && (
                                        // Fix: Removed unsupported 'size' prop from Button component
                                        <Button variant="secondary" onClick={() => setActiveAgentId(item.agentId!)} className="text-xs px-2 py-1">
                                            View
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AgentWrapper>
    );
};