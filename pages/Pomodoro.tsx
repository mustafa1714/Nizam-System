import React, { useState, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { subscribeTasks, updateTask } from '../services/db';
import { Task } from '../types';
import { Play, Pause, RotateCcw } from 'lucide-react';

export const Pomodoro = () => {
  const { user, translations: t } = useApp();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  useEffect(() => {
    if (!user) return;
    return subscribeTasks(user.uid, setTasks);
  }, [user]);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      if (Notification.permission === 'granted') {
        new Notification("Pomodoro Timer", { body: isBreak ? "Break over!" : "Focus session done!" });
      }
      if (!isBreak && selectedTaskId) {
        // Mark task as done? Or just log? For now, we'll auto-complete
        // But usually pomodoro just tracks time. Let's keep it simple.
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, isBreak, selectedTaskId]);

  const toggleTimer = () => {
    if (Notification.permission !== 'granted') Notification.requestPermission();
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(isBreak ? 5 * 60 : 25 * 60);
  };

  const switchMode = () => {
    setIsActive(false);
    const nextIsBreak = !isBreak;
    setIsBreak(nextIsBreak);
    setTimeLeft(nextIsBreak ? 5 * 60 : 25 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
      <h1 className="text-3xl font-bold">{t.pomodoro}</h1>

      <div className="w-full max-w-md">
        <label className="block text-sm font-medium mb-2">{t.activeTasks}</label>
        <select 
          value={selectedTaskId} 
          onChange={(e) => setSelectedTaskId(e.target.value)}
          className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
        >
          <option value="">Select a task to focus on</option>
          {tasks.filter(t => !t.isCompleted).map(task => (
            <option key={task.id} value={task.id}>{task.name}</option>
          ))}
        </select>
      </div>

      <div className="relative w-72 h-72 rounded-full border-8 border-primary-100 dark:border-gray-700 flex flex-col items-center justify-center bg-white dark:bg-gray-800 shadow-xl">
        <span className="text-6xl font-bold text-primary-600 font-mono tracking-wider">
          {formatTime(timeLeft)}
        </span>
        <span className="mt-2 text-gray-500 uppercase tracking-widest text-sm font-semibold">
          {isBreak ? 'Break Time' : 'Focus Time'}
        </span>
      </div>

      <div className="flex gap-4">
        <button 
          onClick={toggleTimer}
          className="w-16 h-16 rounded-full bg-primary-600 hover:bg-primary-700 text-white flex items-center justify-center transition-transform hover:scale-105"
        >
          {isActive ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
        </button>
        <button 
          onClick={resetTimer}
          className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 flex items-center justify-center transition-transform hover:scale-105"
        >
          <RotateCcw size={24} />
        </button>
      </div>

      <button onClick={switchMode} className="text-sm text-primary-600 underline">
        Switch to {isBreak ? 'Focus' : 'Break'}
      </button>
    </div>
  );
};
