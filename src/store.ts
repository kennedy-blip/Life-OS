import { create } from 'zustand';
import { addMinutes } from 'date-fns';

export type Task = {
  id: string;
  title: string;
  category: 'work' | 'personal' | 'health' | 'learning';
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  dueDate: Date;
};

export type Message = {
  id: string;
  sender: string;
  content: string; // This will be "encrypted" in the UI
  timestamp: Date;
  isMe: boolean;
};

export type MoodEntry = {
  id: string;
  mood: 'happy' | 'neutral' | 'sad' | 'energetic' | 'tired';
  note: string;
  timestamp: Date;
};

export type Alert = {
  id: string;
  message: string;
  type: 'exercise' | 'learning' | 'rest' | 'work';
  timestamp: Date;
};

interface AppState {
  currentTab: 'home' | 'tasks' | 'mood' | 'messages' | 'dump';
  setTab: (tab: 'home' | 'tasks' | 'mood' | 'messages' | 'dump') => void;
  
  tasks: Task[];
  addTask: (task: Task) => void;
  toggleTask: (id: string) => void;
  
  messages: Message[];
  addMessage: (msg: Message) => void;
  
  moods: MoodEntry[];
  logMood: (entry: MoodEntry) => void;
  
  dumpInbox: string[];
  addToDump: (text: string) => void;
  processDumpItem: (index: number) => void;
  
  alerts: Alert[];
  addAlert: (alert: Alert) => void;
  
  userStatus: {
    energy: number; // 0-100
    location: string;
    coords?: {
      latitude: number;
      longitude: number;
      accuracy: number;
    };
  };
  updateUserStatus: (status: Partial<{ energy: number; location: string; coords?: { latitude: number; longitude: number; accuracy: number } }>) => void;
}

export const useStore = create<AppState>((set) => ({
  currentTab: 'home',
  setTab: (tab) => set({ currentTab: tab }),
  
  tasks: [
    { id: '1', title: 'Complete Project Proposal', category: 'work', priority: 'high', completed: false, dueDate: addMinutes(new Date(), 120) },
    { id: '2', title: 'Meditation Session', category: 'health', priority: 'medium', completed: false, dueDate: addMinutes(new Date(), 300) },
  ],
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  toggleTask: (id) => set((state) => ({
    tasks: state.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
  })),
  
  messages: [
    { id: '1', sender: 'Alice', content: 'U2FsdGVkX1+...', timestamp: new Date(), isMe: false },
  ],
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  
  moods: [],
  logMood: (entry) => set((state) => ({ moods: [...state.moods, entry] })),
  
  dumpInbox: [],
  addToDump: (text) => set((state) => ({ dumpInbox: [...state.dumpInbox, text] })),
  processDumpItem: (index) => set((state) => ({
    dumpInbox: state.dumpInbox.filter((_, i) => i !== index)
  })),
  
  alerts: [],
  addAlert: (alert) => set((state) => ({ alerts: [alert, ...state.alerts] })),
  
  userStatus: { energy: 80, location: 'Unknown' },
  updateUserStatus: (status) => set((state) => ({ userStatus: { ...state.userStatus, ...status } })),
}));
