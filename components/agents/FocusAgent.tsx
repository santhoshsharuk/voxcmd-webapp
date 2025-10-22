import React, { useState, useEffect, useRef } from 'react';
import { AgentWrapper } from '../ui/AgentWrapper';
import { Button } from '../ui/Button';

const DEFAULT_FOCUS_MINUTES = 25;
const DEFAULT_BREAK_MINUTES = 5;

export const FocusAgent: React.FC = () => {
    const [totalDuration, setTotalDuration] = useState(DEFAULT_FOCUS_MINUTES * 60);
    const [timeLeft, setTimeLeft] = useState(DEFAULT_FOCUS_MINUTES * 60);
    const [isActive, setIsActive] = useState(false);
    const [isBreak, setIsBreak] = useState(false);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Effect to listen for commands from AI Assistant
    useEffect(() => {
        const commandStr = localStorage.getItem('focus_session_command');
        if (commandStr) {
            try {
                const command = JSON.parse(commandStr);
                // Check if command is recent to avoid re-triggering
                if (Date.now() - command.start < 5000) {
                    setIsActive(false); // Stop any current timer
                    setIsBreak(false);
                    setTotalDuration(command.duration * 60);
                    setTimeLeft(command.duration * 60);
                    setIsActive(true); // Auto-start
                    localStorage.removeItem('focus_session_command');
                }
            } catch(e) {
                console.error("Error parsing focus command", e);
                localStorage.removeItem('focus_session_command');
            }
        }
    }, []);

    useEffect(() => {
        if (isActive && timeLeft > 0) {
            timerRef.current = setInterval(() => {
                setTimeLeft(t => t - 1);
            }, 1000);
        } else if (isActive && timeLeft === 0) {
            setIsActive(false);
            if (isBreak) {
                alert("Break's over! Time to focus.");
                setIsBreak(false);
                setTotalDuration(DEFAULT_FOCUS_MINUTES * 60);
                setTimeLeft(DEFAULT_FOCUS_MINUTES * 60);
            } else {
                alert("Focus session complete! Time for a break.");
                setIsBreak(true);
                setTotalDuration(DEFAULT_BREAK_MINUTES * 60);
                setTimeLeft(DEFAULT_BREAK_MINUTES * 60);
            }
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isActive, timeLeft, isBreak]);

    const toggleTimer = () => {
        setIsActive(!isActive);
    };

    const resetTimer = () => {
        setIsActive(false);
        setIsBreak(false);
        setTotalDuration(DEFAULT_FOCUS_MINUTES * 60);
        setTimeLeft(DEFAULT_FOCUS_MINUTES * 60);
    };

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const timeDisplay = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    const progress = (1 - (timeLeft / totalDuration)) * 100;

    return (
        <AgentWrapper title="Focus Timer" description="Use the Pomodoro Technique to boost your productivity.">
            <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="relative w-64 h-64 flex items-center justify-center">
                    <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle
                            className="text-primary"
                            strokeWidth="5"
                            stroke="currentColor"
                            fill="transparent"
                            r="45"
                            cx="50"
                            cy="50"
                        />
                        <circle
                            className="text-highlight"
                            strokeWidth="5"
                            strokeDasharray={2 * Math.PI * 45}
                            strokeDashoffset={(2 * Math.PI * 45) - (progress / 100) * (2 * Math.PI * 45)}
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="transparent"
                            r="45"
                            cx="50"
                            cy="50"
                            style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
                        />
                    </svg>
                    <div className="absolute">
                        <h2 className="text-5xl font-mono font-bold text-white">{timeDisplay}</h2>
                        <p className="text-lg text-text-secondary">{isBreak ? "Break Time" : "Focus Time"}</p>
                    </div>
                </div>

                <div className="flex gap-4 mt-8">
                    <Button onClick={toggleTimer} className="w-32">
                        {isActive ? 'Pause' : 'Start'}
                    </Button>
                    <Button onClick={resetTimer} variant="secondary">
                        Reset
                    </Button>
                </div>
            </div>
        </AgentWrapper>
    );
};