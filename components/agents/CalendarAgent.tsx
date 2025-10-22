import React, { useState, useMemo } from 'react';
import { AgentWrapper } from '../ui/AgentWrapper';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import useLocalStorage from '../../hooks/useLocalStorage';
import type { CalendarEvent } from '../../types';
import { VoiceInputButton } from '../ui/VoiceInputButton';

const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const CalendarAgent: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useLocalStorage<CalendarEvent[]>('calendar_events', []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [eventFormData, setEventFormData] = useState<Partial<CalendarEvent>>({});
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  
  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const openModal = (dateStr: string, event?: CalendarEvent) => {
    setSelectedEventId(event?.id || null);
    setEventFormData({
        date: dateStr,
        title: event?.title || '',
        startTime: event?.startTime || '09:00',
        endTime: event?.endTime || '10:00',
    });
    setIsModalOpen(true);
  };
  
  const closeModal = () => {
    setIsModalOpen(false);
    setEventFormData({});
    setSelectedEventId(null);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventFormData.title || !eventFormData.date) return;

    if (selectedEventId) { // Editing existing event
      setEvents(events.map(ev => ev.id === selectedEventId ? { ...ev, ...eventFormData } as CalendarEvent : ev));
    } else { // Creating new event
      const newEvent: CalendarEvent = {
        id: new Date().toISOString(),
        title: eventFormData.title,
        date: eventFormData.date,
        startTime: eventFormData.startTime || '00:00',
        endTime: eventFormData.endTime || '00:00',
      };
      setEvents([...events, newEvent]);
    }
    closeModal();
  };
  
  const handleDeleteEvent = () => {
    if (!selectedEventId) return;
    setEvents(events.filter(ev => ev.id !== selectedEventId));
    closeModal();
  };
  
  const calendarGrid = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const grid = [];
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      grid.push({ key: `empty-${i}`, isEmpty: true });
    }
    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = formatDate(date);
      const dayEvents = events.filter(e => e.date === dateStr).sort((a,b) => a.startTime.localeCompare(b.startTime));
      grid.push({ key: dateStr, date, day, events: dayEvents, isToday: formatDate(new Date()) === dateStr });
    }
    return grid;
  }, [currentDate, events]);

  return (
    <AgentWrapper title="Calendar Agent" description="Organize your schedule and manage events.">
        <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-4">
                <Button onClick={handleToday} variant="secondary">Today</Button>
                <div className="flex items-center gap-1">
                    <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-accent transition-colors">&lt;</button>
                    <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-accent transition-colors">&gt;</button>
                </div>
                <h2 className="text-xl font-bold text-white">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
            </div>
             <Button onClick={() => openModal(formatDate(new Date()))}>Add Event</Button>
        </div>

        <div className="grid grid-cols-7 gap-1">
            {daysOfWeek.map(day => <div key={day} className="text-center font-semibold text-text-secondary text-sm py-2">{day}</div>)}
            {calendarGrid.map(cell => (
                <div 
                    key={cell.key} 
                    className={`h-32 rounded-lg p-2 flex flex-col transition-colors ${cell.isEmpty ? 'bg-secondary/50' : 'bg-primary hover:bg-primary/80 cursor-pointer'}`}
                    onClick={() => !cell.isEmpty && openModal(cell.key)}
                >
                    {!cell.isEmpty && (
                       <>
                         <span className={`font-semibold ${cell.isToday ? 'bg-highlight text-white rounded-full w-7 h-7 flex items-center justify-center' : 'text-text-main'}`}>{cell.day}</span>
                         <div className="mt-1 space-y-1 overflow-y-auto">
                            {cell.events?.map(event => (
                                <div key={event.id} onClick={(e) => { e.stopPropagation(); openModal(cell.key, event); }} className="bg-accent p-1 rounded-md text-xs text-white truncate">
                                    {event.title}
                                </div>
                            ))}
                         </div>
                       </>
                    )}
                </div>
            ))}
        </div>

        {isModalOpen && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={closeModal}>
                <div className="bg-secondary rounded-lg p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
                    <h3 className="text-xl font-bold mb-4">{selectedEventId ? 'Edit Event' : 'Add Event'}</h3>
                    <form onSubmit={handleSaveEvent} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Title</label>
                            <div className="relative">
                                <Input type="text" value={eventFormData.title || ''} onChange={e => setEventFormData({...eventFormData, title: e.target.value})} required className="pr-12"/>
                                <VoiceInputButton onTranscript={(transcript) => setEventFormData({...eventFormData, title: transcript})} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Date</label>
                            <Input type="date" value={eventFormData.date || ''} onChange={e => setEventFormData({...eventFormData, date: e.target.value})} required/>
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-text-secondary mb-1">Start Time</label>
                                <Input type="time" value={eventFormData.startTime || ''} onChange={e => setEventFormData({...eventFormData, startTime: e.target.value})} required/>
                            </div>
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-text-secondary mb-1">End Time</label>
                                <Input type="time" value={eventFormData.endTime || ''} onChange={e => setEventFormData({...eventFormData, endTime: e.target.value})} required/>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                             {selectedEventId && <Button type="button" variant="secondary" onClick={handleDeleteEvent} className="mr-auto bg-red-600/80 hover:bg-red-600">Delete</Button>}
                            <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                            <Button type="submit">Save</Button>
                        </div>
                    </form>
                </div>
            </div>
        )}

    </AgentWrapper>
  );
};