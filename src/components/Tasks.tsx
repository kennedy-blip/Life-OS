import React, { useState } from 'react';
import { useStore, Task } from '../store';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, Clock, Zap } from 'lucide-react';
import { format } from 'date-fns';

export const Tasks = () => {
  const { tasks, addTask, toggleTask } = useStore();
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    // Simulate NLP categorization based on keywords
    let category: Task['category'] = 'personal';
    if (newTaskTitle.toLowerCase().includes('project') || newTaskTitle.toLowerCase().includes('meet')) category = 'work';
    if (newTaskTitle.toLowerCase().includes('run') || newTaskTitle.toLowerCase().includes('workout')) category = 'health';
    if (newTaskTitle.toLowerCase().includes('study') || newTaskTitle.toLowerCase().includes('learn')) category = 'learning';

    addTask({
      id: Date.now().toString(),
      title: newTaskTitle,
      category,
      priority: 'medium',
      completed: false,
      dueDate: new Date(),
    });
    setNewTaskTitle('');
  };

  return (
    <div className="h-full w-full p-6 space-y-6 pb-32 overflow-y-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Task Tracker</h2>
        <div className="p-2 bg-indigo-100 rounded-full text-indigo-600">
          <Zap size={20} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-violet-500 to-indigo-600 rounded-3xl p-4 text-white shadow-lg shadow-indigo-200">
          <p className="text-sm opacity-80">Pending</p>
          <p className="text-3xl font-bold">{tasks.filter(t => !t.completed).length}</p>
        </div>
        <div className="bg-white rounded-3xl p-4 text-slate-800 shadow-md border border-slate-100">
          <p className="text-sm text-slate-400">Completed</p>
          <p className="text-3xl font-bold">{tasks.filter(t => t.completed).length}</p>
        </div>
      </div>

      <form onSubmit={handleAddTask} className="relative">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="New task... (NLP Auto-tagging)"
          className="w-full bg-white rounded-2xl py-4 pl-6 pr-14 shadow-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        />
        <button
          type="submit"
          className="absolute right-2 top-2 p-2 bg-indigo-600 rounded-xl text-white shadow-md hover:bg-indigo-700 transition-colors"
        >
          <Plus size={24} />
        </button>
      </form>

      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-slate-700 pl-2">Prioritized List</h3>
        <AnimatePresence>
          {tasks.sort((a, b) => Number(a.completed) - Number(b.completed)).map((task) => (
            <motion.div
              key={task.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`group flex items-center p-4 rounded-2xl border transition-all duration-300 ${
                task.completed
                  ? 'bg-slate-50 border-transparent opacity-60'
                  : 'bg-white border-white shadow-lg shadow-slate-200/50 hover:shadow-indigo-100 hover:border-indigo-100'
              }`}
            >
              <button
                onClick={() => toggleTask(task.id)}
                className={`flex-shrink-0 w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center transition-colors ${
                  task.completed
                    ? 'bg-green-500 border-green-500 text-white'
                    : 'border-slate-300 text-transparent hover:border-indigo-500'
                }`}
              >
                <Check size={14} strokeWidth={3} />
              </button>
              
              <div className="flex-1">
                <p className={`font-medium ${task.completed ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                  {task.title}
                </p>
                <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                  <span className={`px-2 py-0.5 rounded-full capitalize ${
                    task.category === 'work' ? 'bg-blue-100 text-blue-600' :
                    task.category === 'health' ? 'bg-green-100 text-green-600' :
                    task.category === 'learning' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {task.category}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} /> {format(new Date(task.dueDate), 'h:mm a')}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
