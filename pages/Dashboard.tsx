import React, { useEffect, useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { subscribeProjects, subscribeTasks, subscribeClients } from '../services/db';
import { Project, Task, Client } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export const Dashboard = () => {
  const { user, translations: t } = useApp();
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    if (!user) return;
    const unsubP = subscribeProjects(user.uid, setProjects);
    const unsubT = subscribeTasks(user.uid, setTasks);
    const unsubC = subscribeClients(user.uid, setClients);
    return () => { unsubP(); unsubT(); unsubC(); };
  }, [user]);

  const activeTasks = tasks.filter(t => !t.isCompleted).length;
  const completedTasks = tasks.filter(t => t.isCompleted).length;

  const data = [
    { name: t.activeTasks, count: activeTasks },
    { name: t.completedTasks, count: completedTasks },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t.dashboard}</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">{t.totalProjects}</h3>
          <p className="text-3xl font-bold mt-2 text-primary-600">{projects.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">{t.activeTasks}</h3>
          <p className="text-3xl font-bold mt-2 text-orange-500">{activeTasks}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">{t.clients}</h3>
          <p className="text-3xl font-bold mt-2 text-blue-500">{clients.length}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-semibold mb-4">{t.analytics}</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
              <XAxis dataKey="name" className="text-sm" />
              <YAxis />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', color: '#fff', border: 'none' }}
              />
              <Bar dataKey="count" fill="#ea580c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};