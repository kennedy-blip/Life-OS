import React, { useState } from 'react';
import { useStore } from '../store';
import { motion } from 'framer-motion';
import { Send, Lock, Unlock } from 'lucide-react';
import { format } from 'date-fns';

const encrypt = (text: string) => {
  return text.split('').map(c => String.fromCharCode(c.charCodeAt(0) + 1)).join('');
};

const decrypt = (text: string) => {
  return text.split('').map(c => String.fromCharCode(c.charCodeAt(0) - 1)).join('');
};

export const Messaging = () => {
  const { messages, addMessage } = useStore();
  const [inputText, setInputText] = useState('');
  const [decryptionKey, setDecryptionKey] = useState('');
  const [isDecrypted, setIsDecrypted] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    addMessage({
      id: Date.now().toString(),
      sender: 'Me',
      content: encrypt(inputText),
      timestamp: new Date(),
      isMe: true,
    });
    setInputText('');

    // Simulate reply
    setTimeout(() => {
      addMessage({
        id: (Date.now() + 1).toString(),
        sender: 'Alice',
        content: encrypt('That sounds great! Let me know when you are free.'),
        timestamp: new Date(),
        isMe: false,
      });
    }, 2000);
  };

  const toggleEncryption = () => {
    if (decryptionKey === '1234') {
      setIsDecrypted(!isDecrypted);
    } else {
      alert('Wrong code! Try "1234"');
    }
  };

  return (
    <div className="h-full w-full p-6 pb-32 flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Secure Chat</h2>
        <div className="flex items-center gap-2">
           <input 
             type="password" 
             placeholder="Key: 1234" 
             className="w-20 p-2 rounded-lg text-sm bg-slate-100 border-none focus:ring-2 focus:ring-indigo-500"
             value={decryptionKey}
             onChange={e => setDecryptionKey(e.target.value)}
           />
           <button 
             onClick={toggleEncryption}
             className={`p-2 rounded-full ${isDecrypted ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}
           >
             {isDecrypted ? <Unlock size={18} /> : <Lock size={18} />}
           </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] p-4 rounded-2xl ${
              msg.isMe 
                ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-br-none' 
                : 'bg-white text-slate-800 rounded-bl-none shadow-sm'
            }`}>
              {!msg.isMe && <p className="text-xs font-bold mb-1 opacity-50">{msg.sender}</p>}
              <p className="font-mono text-sm break-all">
                {isDecrypted ? decrypt(msg.content) : msg.content}
              </p>
              <p className={`text-[10px] mt-2 text-right ${msg.isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                {format(new Date(msg.timestamp), 'h:mm a')}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <form onSubmit={handleSend} className="mt-4 relative">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type a message..."
          className="w-full bg-white rounded-2xl py-4 pl-6 pr-14 shadow-lg shadow-indigo-100 border border-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        />
        <button
          type="submit"
          className="absolute right-2 top-2 p-2 bg-indigo-600 rounded-xl text-white shadow-md hover:bg-indigo-700 transition-colors"
        >
          <Send size={24} />
        </button>
      </form>
    </div>
  );
};
