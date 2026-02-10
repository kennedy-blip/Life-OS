import React from 'react';
import { useStore } from '../store';
import { Home, ListTodo, Smile, MessageSquareLock, BrainCircuit } from 'lucide-react';
import { motion } from 'framer-motion';

const tabs = [
  { id: 'home', icon: Home, label: 'Home' },
  { id: 'tasks', icon: ListTodo, label: 'Tasks' },
  { id: 'mood', icon: Smile, label: 'Mood' },
  { id: 'messages', icon: MessageSquareLock, label: 'Chat' },
  { id: 'dump', icon: BrainCircuit, label: 'Dump' },
] as const;

export const Navigation = () => {
  const { currentTab, setTab } = useStore();

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 z-50">
      <div className="mx-auto max-w-md bg-white/80 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-2 flex justify-between items-center relative overflow-hidden">
        {tabs.map((tab) => {
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setTab(tab.id)}
              className={`relative z-10 flex flex-col items-center justify-center w-full h-14 rounded-2xl transition-all duration-300 ${
                isActive ? 'text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl shadow-lg shadow-indigo-200"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <span className="relative z-20">
                <tab.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              </span>
              {isActive && (
                <motion.span
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative z-20 text-[10px] font-bold mt-1"
                >
                  {tab.label}
                </motion.span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
