import React, { useState } from 'react';
import { AgentWrapper } from '../ui/AgentWrapper';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import useLocalStorage from '../../hooks/useLocalStorage';
import type { TodoItem } from '../../types';
import { VoiceInputButton } from '../ui/VoiceInputButton';

export const TodoAgent: React.FC = () => {
    const [todos, setTodos] = useLocalStorage<TodoItem[]>('todos', []);
    const [text, setText] = useState('');

    const addTodo = (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;
        const newTodo: TodoItem = {
            id: new Date().toISOString(),
            text,
            completed: false,
        };
        setTodos([newTodo, ...todos]);
        setText('');
    };

    const toggleTodo = (id: string) => {
        setTodos(todos.map(todo => todo.id === id ? { ...todo, completed: !todo.completed } : todo));
    };

    const deleteTodo = (id: string) => {
        setTodos(todos.filter(todo => todo.id !== id));
    };

    const completedCount = todos.filter(t => t.completed).length;
    const pendingCount = todos.length - completedCount;

    return (
        <AgentWrapper title="Todo List" description="Manage your tasks and stay organized.">
            <form onSubmit={addTodo} className="flex gap-2 mb-6">
                <div className="relative flex-grow">
                    <Input
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Add a new task..."
                        className="pr-12"
                    />
                    <VoiceInputButton onTranscript={setText} />
                </div>
                <Button type="submit">Add Task</Button>
            </form>

            <div className="mb-4 text-sm text-text-secondary">
                <span>{pendingCount} pending</span> | <span>{completedCount} completed</span>
            </div>

            <div className="space-y-3">
                {todos.length > 0 ? todos.map(todo => (
                     <div key={todo.id} className={`flex items-center bg-primary p-3 rounded-lg transition-opacity ${todo.completed ? 'opacity-50' : ''}`}>
                        <input
                            type="checkbox"
                            checked={todo.completed}
                            onChange={() => toggleTodo(todo.id)}
                            className="h-5 w-5 rounded border-gray-300 text-highlight focus:ring-highlight"
                        />
                        <span className={`ml-4 flex-1 text-text-main ${todo.completed ? 'line-through' : ''}`}>
                            {todo.text}
                        </span>
                        <Button variant="secondary" onClick={() => deleteTodo(todo.id)} className="bg-red-600/20 hover:bg-red-600/50 text-red-400 hover:text-white text-xs px-2 py-1">
                            Delete
                        </Button>
                    </div>
                )) : (
                    <p className="text-center text-text-secondary py-8">No tasks yet. Add a task to get started.</p>
                )}
            </div>
        </AgentWrapper>
    );
};