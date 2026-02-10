import React, { useEffect } from 'react';
import { useStore } from './store';
import { Navigation } from './components/Navigation';
import { Home } from './components/Home';
import { Tasks } from './components/Tasks';
import { MoodTracker } from './components/MoodTracker';
import { Messaging } from './components/Messaging';
import { SmartDump } from './components/SmartDump';
import { AnimatePresence, motion } from 'framer-motion';

export const App = () => {
  const { currentTab, addAlert } = useStore();

  // Simulated Smart Prioritization Logic
  useEffect(() => {
    // Simulate incoming alerts every 30 seconds for demo purposes
    const interval = setInterval(() => {
      const types = ['exercise', 'learning', 'rest', 'work'] as const;
      const type = types[Math.floor(Math.random() * types.length)];
      
      let message = '';
      switch (type) {
        case 'exercise': message = 'High energy detected! Perfect time for a quick HIIT workout.'; break;
        case 'learning': message = 'Focus peak incoming. Recommended: Deep Work Session.'; break;
        case 'rest': message = 'Energy dipping. Take a 5-min breathing break.'; break;
        case 'work': message = 'You are at the office. Review your "High Priority" tasks.'; break;
      }

      // Play beep sound
      // const audio = new Audio('/beep.mp3'); // Would need a file
      // audio.play().catch(() => {}); // catch play errors

      // Only add occasionally
      if (Math.random() > 0.7) {
        addAlert({
          id: Date.now().toString(),
          type,
          message,
          timestamp: new Date(),
        });
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [addAlert]);

  const renderContent = () => {
    switch (currentTab) {
      case 'home': return <Home />;
      case 'tasks': return <Tasks />;
      case 'mood': return <MoodTracker />;
      case 'messages': return <Messaging />;
      case 'dump': return <SmartDump />;
      default: return <Home />;
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-50 flex justify-center overflow-hidden font-sans text-slate-900">
      {/* Mobile Container */}
      <div className="w-full max-w-md h-full bg-slate-50 relative flex flex-col shadow-2xl overflow-hidden">
        {/* Content Area */}
        <main className="flex-1 overflow-hidden relative">
           <AnimatePresence mode="wait">
             <motion.div
               key={currentTab}
               initial={{ opacity: 0, scale: 0.98 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 1.02 }}
               transition={{ duration: 0.2 }}
               className="h-full w-full"
             >
               {renderContent()}
             </motion.div>
           </AnimatePresence>
        </main>
        
        {/* Navigation */}
        <Navigation />
      </div>
    </div>
  );
};
