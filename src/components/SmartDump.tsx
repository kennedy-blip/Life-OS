import React, { useState } from 'react';
import { useStore } from '../store';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, ArrowRight, Mic, Calendar, CheckSquare, MessageSquare } from 'lucide-react';

export const SmartDump = () => {
  const { dumpInbox, addToDump, processDumpItem } = useStore();
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    addToDump(input);
    setInput('');
  };

  const handleSmartSort = (index: number, type: 'task' | 'event' | 'message') => {
    setIsProcessing(true);
    setTimeout(() => {
      // Simulate processing
      processDumpItem(index);
      setIsProcessing(false);
      // In a real app, this would route the data to the correct store slice
      alert(`Moved item to ${type}!`);
    }, 800);
  };

  return (
    <div className="h-full w-full p-6 pb-32 flex flex-col space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex p-4 bg-indigo-50 rounded-full text-indigo-600 mb-2">
          <BrainCircuit size={40} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Smart Dump</h2>
        <p className="text-slate-500">Unload your mind. We'll sort it later.</p>
      </div>

      <form onSubmit={handleSubmit} className="relative">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="What's on your mind? (Idea, task, event...)"
          className="w-full bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border-none resize-none focus:ring-2 focus:ring-indigo-500/50 min-h-[150px]"
        />
        <div className="absolute bottom-4 right-4 flex gap-2">
          <button type="button" className="p-3 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200">
            <Mic size={20} />
          </button>
          <button type="submit" className="p-3 bg-indigo-600 rounded-full text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200">
            <ArrowRight size={20} />
          </button>
        </div>
      </form>

      <div className="flex-1 overflow-y-auto space-y-4">
        <h3 className="font-bold text-slate-700">Inbox ({dumpInbox.length})</h3>
        <AnimatePresence>
          {dumpInbox.map((item, index) => (
            <motion.div
              key={index}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100"
            >
              <p className="text-slate-800 mb-3">{item}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => handleSmartSort(index, 'task')}
                  className="flex-1 py-2 flex items-center justify-center gap-1 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-100"
                >
                  <CheckSquare size={14} /> Task
                </button>
                <button
                  onClick={() => handleSmartSort(index, 'event')}
                  className="flex-1 py-2 flex items-center justify-center gap-1 bg-green-50 text-green-600 rounded-xl text-xs font-bold hover:bg-green-100"
                >
                  <Calendar size={14} /> Event
                </button>
                <button
                  onClick={() => handleSmartSort(index, 'message')}
                  className="flex-1 py-2 flex items-center justify-center gap-1 bg-purple-50 text-purple-600 rounded-xl text-xs font-bold hover:bg-purple-100"
                >
                  <MessageSquare size={14} /> Msg
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      
      {isProcessing && (
        <div className="absolute inset-0 bg-white/50 backdrop-blur-sm flex items-center justify-center z-50 rounded-3xl">
          <div className="animate-spin text-indigo-600">
            <BrainCircuit size={48} />
          </div>
        </div>
      )}
    </div>
  );
};
