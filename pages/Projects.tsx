
import React, { useState, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { 
  subscribeProjects, subscribeClients, subscribeTasks, 
  addProject, deleteProject, updateProject, addTask, deleteTask, updateTask 
} from '../services/db';
import { Project, Client, Task } from '../types';
import { Plus, Trash2, CheckCircle2, Circle, Pencil } from 'lucide-react';
import { DateTimePicker } from '../components/DateTimePicker';

export const Projects = () => {
  const { user, translations: t } = useApp();
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  
  // Modals
  const [showProjModal, setShowProjModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState<string | null>(null); // projectId or null

  // Editing States
  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  // Forms
  const [projForm, setProjForm] = useState<Partial<Project>>({});
  const [taskForm, setTaskForm] = useState<Partial<Task>>({});

  useEffect(() => {
    if (!user) return;
    const uP = subscribeProjects(user.uid, setProjects);
    const uC = subscribeClients(user.uid, setClients);
    const uT = subscribeTasks(user.uid, setTasks);
    return () => { uP(); uC(); uT(); };
  }, [user]);

  const handleProjSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (editingProjId) {
      await updateProject(editingProjId, {
        name: projForm.name!,
        clientId: projForm.clientId || '',
        startDate: projForm.startDate,
        endDate: projForm.endDate,
        description: projForm.description || ''
      });
    } else {
      await addProject({
        name: projForm.name!,
        clientId: projForm.clientId || '',
        userId: user.uid,
        startDate: projForm.startDate || new Date().toISOString(),
        endDate: projForm.endDate || new Date().toISOString(),
        status: 'active',
        color: '#' + Math.floor(Math.random()*16777215).toString(16),
        description: projForm.description || ''
      });
    }
    
    setShowProjModal(false);
    setEditingProjId(null);
    setProjForm({});
  };

  const handleEditProject = (project: Project) => {
    setEditingProjId(project.id);
    setProjForm(project);
    setShowProjModal(true);
  };

  const handleOpenAddProject = () => {
    setEditingProjId(null);
    setProjForm({ startDate: new Date().toISOString(), endDate: new Date().toISOString() });
    setShowProjModal(true);
  };

  const handleTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !showTaskModal) return;

    if (editingTaskId) {
      await updateTask(editingTaskId, {
        name: taskForm.name!,
        startTime: taskForm.startTime,
        endTime: taskForm.endTime
      });
    } else {
      await addTask({
        name: taskForm.name!,
        projectId: showTaskModal,
        userId: user.uid,
        startTime: taskForm.startTime || new Date().toISOString(),
        endTime: taskForm.endTime || new Date().toISOString(),
        isCompleted: false,
        isPomodoro: false
      });
    }
    
    setShowTaskModal(null);
    setEditingTaskId(null);
    setTaskForm({});
  };

  const handleEditTask = (task: Task) => {
    setEditingTaskId(task.id);
    setTaskForm(task);
    setShowTaskModal(task.projectId);
  };

  const handleOpenAddTask = (projectId: string) => {
    setEditingTaskId(null);
    setTaskForm({ startTime: new Date().toISOString(), endTime: new Date().toISOString() });
    setShowTaskModal(projectId);
  };

  const toggleTask = async (task: Task) => {
    await updateTask(task.id, { isCompleted: !task.isCompleted });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">{t.projects}</h1>
        <button 
          onClick={handleOpenAddProject}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus size={20} />
          {t.addProject}
        </button>
      </div>

      <div className="grid gap-6">
        {projects.map(project => {
          const clientName = clients.find(c => c.id === project.clientId)?.name;
          const projectTasks = tasks.filter(task => task.projectId === project.id);
          const completedCount = projectTasks.filter(t => t.isCompleted).length;
          const progress = projectTasks.length > 0 ? (completedCount / projectTasks.length) * 100 : 0;

          return (
            <div key={project.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
              <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-start bg-gray-50/50 dark:bg-gray-800/50">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{backgroundColor: project.color}}></span>
                    {project.name}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {clientName ? `${t.client}: ${clientName}` : 'No Client'} • 
                    {new Date(project.startDate).toLocaleDateString()} - {new Date(project.endDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                   <button onClick={() => handleEditProject(project)} className="text-blue-500 hover:text-blue-700 p-1">
                      <Pencil size={18} />
                   </button>
                   <button onClick={() => deleteProject(project.id)} className="text-red-400 hover:text-red-600 p-1">
                      <Trash2 size={18} />
                   </button>
                </div>
              </div>

              <div className="p-6">
                 {/* Progress Bar */}
                 <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-6">
                    <div className="bg-primary-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                 </div>

                 <div className="space-y-3">
                    {projectTasks.map(task => (
                      <div key={task.id} className="flex items-center justify-between group">
                        <div className="flex items-center gap-3">
                          <button onClick={() => toggleTask(task)} className={`${task.isCompleted ? 'text-green-500' : 'text-gray-400'}`}>
                            {task.isCompleted ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                          </button>
                          <span className={`${task.isCompleted ? 'line-through text-gray-400' : ''}`}>{task.name}</span>
                          <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                            {new Date(task.startTime).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEditTask(task)} className="text-blue-400 hover:text-blue-600 p-1">
                             <Pencil size={16} />
                          </button>
                          <button onClick={() => deleteTask(task.id)} className="text-red-400 hover:text-red-600 p-1">
                             <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                 </div>
                 
                 <button 
                  onClick={() => handleOpenAddTask(project.id)}
                  className="mt-4 text-sm text-primary-600 hover:underline flex items-center gap-1"
                >
                  <Plus size={16} /> {t.addTask}
                 </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Project Modal */}
      {showProjModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editingProjId ? 'Edit Project' : t.addProject}</h2>
            <form onSubmit={handleProjSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">{t.name} <span className="text-red-500">*</span></label>
                <input 
                  required
                  value={projForm.name || ''}
                  onChange={e => setProjForm({...projForm, name: e.target.value})}
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">{t.client}</label>
                <select 
                  value={projForm.clientId || ''}
                  onChange={e => setProjForm({...projForm, clientId: e.target.value})}
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">Select Client</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <DateTimePicker 
                   label={t.startDate} 
                   value={projForm.startDate} 
                   onChange={val => setProjForm({...projForm, startDate: val})}
                   required 
                 />
                 <DateTimePicker 
                   label={t.endDate} 
                   value={projForm.endDate} 
                   onChange={val => setProjForm({...projForm, endDate: val})}
                   required 
                 />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">{t.description}</label>
                <textarea 
                  value={projForm.description || ''}
                  onChange={e => setProjForm({...projForm, description: e.target.value})}
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowProjModal(false)} className="px-4 py-2 text-gray-600 dark:text-gray-300">{t.cancel}</button>
                <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg">{t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editingTaskId ? 'Edit Task' : t.addTask}</h2>
            <form onSubmit={handleTaskSubmit} className="space-y-4">
              <div>
                 <label className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">{t.name} <span className="text-red-500">*</span></label>
                 <input 
                  required
                  value={taskForm.name || ''}
                  onChange={e => setTaskForm({...taskForm, name: e.target.value})}
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <DateTimePicker 
                   label="Start Time" 
                   value={taskForm.startTime} 
                   onChange={val => setTaskForm({...taskForm, startTime: val})}
                   required 
                 />
                 <DateTimePicker 
                   label="End Time" 
                   value={taskForm.endTime} 
                   onChange={val => setTaskForm({...taskForm, endTime: val})}
                   required 
                 />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowTaskModal(null)} className="px-4 py-2 text-gray-600 dark:text-gray-300">{t.cancel}</button>
                <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg">{t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
