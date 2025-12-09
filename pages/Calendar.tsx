import React, { useState, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { subscribeTasks, subscribeProjects } from '../services/db';
import { Task, Project } from '../types';

export const Calendar = () => {
  const { user, translations: t, language } = useApp();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    if (!user) return;
    const uT = subscribeTasks(user.uid, setTasks);
    const uP = subscribeProjects(user.uid, setProjects);
    return () => { uT(); uP(); };
  }, [user]);

  // Generate week days
  const startOfWeek = new Date(currentDate);
  const day = startOfWeek.getDay();
  // Adjust for week start? Let's assume standard Sunday/Monday. 
  // Simple view: 7 days starting from current day or fixed week? 
  // Let's do fixed week start (Sunday).
  const diff = startOfWeek.getDate() - day;
  startOfWeek.setDate(diff);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d;
  });

  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getTaskForSlot = (day: Date, hour: number) => {
    const slotStart = new Date(day);
    slotStart.setHours(hour, 0, 0, 0);
    const slotEnd = new Date(day);
    slotEnd.setHours(hour + 1, 0, 0, 0);

    return tasks.find(task => {
      const taskStart = new Date(task.startTime);
      const taskEnd = new Date(task.endTime);
      // Check overlap
      return taskStart < slotEnd && taskEnd > slotStart;
    });
  };

  const getProjectColor = (projectId: string) => {
    const proj = projects.find(p => p.id === projectId);
    return proj ? proj.color : '#ccc';
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <h1 className="text-3xl font-bold mb-4">{t.calendar}</h1>
      
      <div className="flex-1 overflow-auto border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
        <div className="min-w-[800px]">
          {/* Header */}
          <div className="grid grid-cols-8 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
            <div className="p-4 text-center font-bold text-gray-400 border-r border-gray-200 dark:border-gray-700">
              {t.time}
            </div>
            {weekDays.map((d, i) => (
              <div key={i} className="p-4 text-center border-r border-gray-200 dark:border-gray-700 last:border-r-0">
                <div className="font-bold">{d.toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'short' })}</div>
                <div className="text-xs text-gray-500">{d.getDate()}</div>
              </div>
            ))}
          </div>

          {/* Grid */}
          <div className="relative">
            {hours.map(hour => (
              <div key={hour} className="grid grid-cols-8 h-16 border-b border-gray-200 dark:border-gray-700">
                {/* Time Column */}
                <div className="p-2 text-xs text-center text-gray-400 border-r border-gray-200 dark:border-gray-700">
                  {hour}:00
                </div>

                {/* Days Columns */}
                {weekDays.map((day, dayIdx) => {
                   const task = getTaskForSlot(day, hour);
                   return (
                    <div key={dayIdx} className="border-r border-gray-200 dark:border-gray-700 last:border-r-0 relative p-1">
                      {task && (
                        <div 
                          className="w-full h-full rounded text-xs p-1 text-white overflow-hidden"
                          style={{ backgroundColor: getProjectColor(task.projectId) }}
                        >
                          {task.name}
                        </div>
                      )}
                    </div>
                   );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
