import React, { useState } from 'react';
import { useStore, MoodEntry } from '../store';
import { motion } from 'framer-motion';
import { Smile, Meh, Frown, Zap, Battery, CloudRain } from 'lucide-react';
import { format } from 'date-fns';

const moodOptions = [
  { value: 'happy', icon: Smile, color: 'text-green-500', bg: 'bg-green-100' },
  { value: 'neutral', icon: Meh, color: 'text-blue-500', bg: 'bg-blue-100' },
  { value: 'sad', icon: Frown, color: 'text-slate-500', bg: 'bg-slate-100' },
  { value: 'energetic', icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-100' },
  { value: 'tired', icon: Battery, color: 'text-orange-500', bg: 'bg-orange-100' },
] as const;

export const MoodTracker = () => {
  const { moods, logMood } = useStore();
  const [selectedMood, setSelectedMood] = useState<MoodEntry['mood'] | null>(null);

  const handleLogMood = () => {
    if (selectedMood) {
      logMood({
        id: Date.now().toString(),
        mood: selectedMood,
        note: '',
        timestamp: new Date(),
      });
      setSelectedMood(null);
    }
  };

  return (
    <div className="h-full w-full p-6 space-y-8 pb-32 overflow-y-auto">
      <h2 className="text-2xl font-bold text-slate-800">Mood Tracker</h2>

      <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50">
        <p className="text-center text-slate-500 mb-6 font-medium">How are you feeling right now?</p>
        <div className="flex justify-between gap-2 mb-8">
          {moodOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setSelectedMood(option.value)}
              className={`relative flex flex-col items-center gap-2 p-2 rounded-2xl transition-all ${
                selectedMood === option.value ? 'scale-110' : 'opacity-60 hover:opacity-100'
              }`}
            >
              <div className={`p-3 rounded-2xl ${option.bg} ${option.color} shadow-sm`}>
                <option.icon size={28} />
              </div>
              <span className="text-xs font-medium text-slate-400 capitalize">{option.value}</span>
              {selectedMood === option.value && (
                <motion.div
                  layoutId="mood-ring"
                  className="absolute inset-0 border-2 border-indigo-500 rounded-2xl"
                  initial={false}
                  transition={{ type: 'spring' }}
                />
              )}
            </button>
          ))}
        </div>
        
        <button
          onClick={handleLogMood}
          disabled={!selectedMood}
          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:shadow-none"
        >
          Log Mood
        </button>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 px-2">Recent Logs</h3>
        {moods.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-slate-400">
            <CloudRain size={48} className="mb-4 opacity-50" />
            <p>No mood logs yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {moods.slice().reverse().map((entry) => {
              const moodConfig = moodOptions.find(m => m.value === entry.mood);
              const Icon = moodConfig?.icon || Smile;
              
              return (
                <div key={entry.id} className="flex items-center gap-4 p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-white/40">
                  <div className={`p-3 rounded-xl ${moodConfig?.bg} ${moodConfig?.color}`}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 capitalize">{entry.mood}</p>
                    <p className="text-xs text-slate-400">{format(new Date(entry.timestamp), 'PP p')}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
