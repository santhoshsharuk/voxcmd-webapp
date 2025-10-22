import React, { useState, useEffect } from 'react';
import { AgentWrapper } from '../ui/AgentWrapper';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import useLocalStorage from '../../hooks/useLocalStorage';
import type { Alarm } from '../../types';
import { VoiceInputButton } from '../ui/VoiceInputButton';

export const AlarmAgent: React.FC = () => {
    const [alarms, setAlarms] = useLocalStorage<Alarm[]>('alarms', []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [alarmFormData, setAlarmFormData] = useState<Partial<Alarm>>({ time: '07:00', label: '', enabled: true });
    const [selectedAlarmId, setSelectedAlarmId] = useState<string | null>(null);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);
    
    const openModal = (alarm?: Alarm) => {
        setSelectedAlarmId(alarm?.id || null);
        setAlarmFormData({
            time: alarm?.time || '07:00',
            label: alarm?.label || '',
            enabled: alarm?.enabled ?? true,
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setAlarmFormData({ time: '07:00', label: '', enabled: true });
        setSelectedAlarmId(null);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!alarmFormData.time) return;
        
        if (selectedAlarmId) {
            setAlarms(alarms.map(a => a.id === selectedAlarmId ? { ...a, ...alarmFormData } as Alarm : a));
        } else {
            const newAlarm: Alarm = {
                id: new Date().toISOString(),
                time: alarmFormData.time,
                label: alarmFormData.label || 'Alarm',
                enabled: alarmFormData.enabled ?? true,
            };
            setAlarms([...alarms, newAlarm]);
        }
        closeModal();
    };
    
    const handleDelete = () => {
        if (!selectedAlarmId) return;
        setAlarms(alarms.filter(a => a.id !== selectedAlarmId));
        closeModal();
    };
    
    const toggleAlarm = (id: string) => {
        setAlarms(alarms.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
    };

    const sortedAlarms = [...alarms].sort((a, b) => a.time.localeCompare(b.time));

    return (
        <AgentWrapper title="Alarm Clock" description="Manage your alarms to wake up on time.">
            <div className="flex justify-between items-center mb-6">
                <div className="text-center">
                    <p className="text-5xl font-mono text-white font-bold">{currentTime.toLocaleTimeString()}</p>
                    <p className="text-text-secondary">{currentTime.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <Button onClick={() => openModal()}>Add Alarm</Button>
            </div>
            
            <div className="space-y-3">
                {sortedAlarms.length > 0 ? sortedAlarms.map(alarm => (
                    <div key={alarm.id} className="flex items-center bg-primary p-4 rounded-lg">
                        <div className="flex-1 cursor-pointer" onClick={() => openModal(alarm)}>
                            <p className={`text-3xl font-mono ${alarm.enabled ? 'text-white' : 'text-text-secondary'}`}>{alarm.time}</p>
                            <p className={`text-sm ${alarm.enabled ? 'text-text-main' : 'text-text-secondary'}`}>{alarm.label}</p>
                        </div>
                        <label htmlFor={`toggle-${alarm.id}`} className="flex items-center cursor-pointer">
                            <div className="relative">
                                <input type="checkbox" id={`toggle-${alarm.id}`} className="sr-only" checked={alarm.enabled} onChange={() => toggleAlarm(alarm.id)} />
                                <div className={`block w-14 h-8 rounded-full ${alarm.enabled ? 'bg-highlight' : 'bg-accent'}`}></div>
                                <div className="dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform"></div>
                            </div>
                        </label>
                    </div>
                )) : (
                    <p className="text-center text-text-secondary py-8">No alarms set. Add an alarm to get started.</p>
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={closeModal}>
                    <div className="bg-secondary rounded-lg p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
                        <h3 className="text-xl font-bold mb-4">{selectedAlarmId ? 'Edit Alarm' : 'Add Alarm'}</h3>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1">Time</label>
                                <Input type="time" value={alarmFormData.time} onChange={e => setAlarmFormData({...alarmFormData, time: e.target.value})} required/>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1">Label</label>
                                <div className="relative">
                                    <Input type="text" value={alarmFormData.label} onChange={e => setAlarmFormData({...alarmFormData, label: e.target.value})} placeholder="e.g., Wake up" className="pr-12"/>
                                    <VoiceInputButton onTranscript={(transcript) => setAlarmFormData({...alarmFormData, label: transcript})} />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                {selectedAlarmId && <Button type="button" variant="secondary" onClick={handleDelete} className="mr-auto bg-red-600/80 hover:bg-red-600">Delete</Button>}
                                <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                                <Button type="submit">Save</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <style>{`.dot { transform: translateX(0); } input:checked ~ .dot { transform: translateX(100%); }`}</style>
        </AgentWrapper>
    );
};