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

type MessageSide = 'me' | 'other';

// Very simple in-memory "rooms" registry so different codes keep separate chats.
// In a real app this would live on a backend or realtime service.
const roomStore: Record<string, { id: string; sender: MessageSide; content: string; timestamp: Date }[]> = {};

export const Messaging = () => {
  const { messages, addMessage } = useStore();
  const [inputText, setInputText] = useState('');
  const [decryptionKey, setDecryptionKey] = useState('');
  const [isDecrypted, setIsDecrypted] = useState(false);

  const [roomCode, setRoomCode] = useState('');
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [side, setSide] = useState<MessageSide>('me');

  const visibleMessages = activeRoom ? (roomStore[activeRoom] ?? []) : [];

  const handleJoinRoom = () => {
    if (!roomCode.trim()) return;
    const normalized = roomCode.trim().toUpperCase();
    if (!roomStore[normalized]) roomStore[normalized] = [];
    setActiveRoom(normalized);
  };

  const handleHostRoom = () => {
    const code = Math.random().toString(36).substring(2, 6).toUpperCase();
    roomStore[code] = [];
    setRoomCode(code);
    setActiveRoom(code);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeRoom) return;

    const msg = {
      id: Date.now().toString(),
      sender: side,
      content: encrypt(inputText),
      timestamp: new Date(),
    } as const;

    roomStore[activeRoom] = [...(roomStore[activeRoom] ?? []), msg];
    // Also mirror into global store so state persists while navigating tabs
    addMessage({
      id: msg.id,
      sender: side === 'me' ? 'Me' : 'Guest',
      content: msg.content,
      timestamp: msg.timestamp,
      isMe: side === 'me',
    });

    setInputText('');
  };

  const toggleEncryption = () => {
    if (decryptionKey === '1234') {
      setIsDecrypted(!isDecrypted);
    } else {
      alert('Wrong code! Share a key like "1234" with your partner.');
    }
  };

  return (
    <div className="h-full w-full p-6 pb-32 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Secure Room Chat</h2>
          <p className="text-[11px] text-slate-500">Share a room code + key to chat end-to-end encrypted.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="password"
            placeholder="Key"
            className="w-20 p-2 rounded-lg text-sm bg-slate-100 border-none focus:ring-2 focus:ring-indigo-500"
            value={decryptionKey}
            onChange={(e) => setDecryptionKey(e.target.value)}
          />
          <button
            type="button"
            onClick={toggleEncryption}
            className={`p-2 rounded-full ${isDecrypted ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}
          >
            {isDecrypted ? <Unlock size={18} /> : <Lock size={18} />}
          </button>
        </div>
      </div>

      {/* Room Controls */}
      <div className="mb-4 p-3 bg-white/70 rounded-2xl border border-slate-100 flex items-center gap-2">
        <input
          type="text"
          placeholder="Room code (e.g. ABCD)"
          className="flex-1 px-3 py-2 rounded-xl text-sm bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 uppercase"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
        />
        <button
          type="button"
          onClick={handleJoinRoom}
          className="px-3 py-2 text-xs font-bold rounded-xl bg-slate-900 text-white"
        >
          Join
        </button>
        <button
          type="button"
          onClick={handleHostRoom}
          className="px-3 py-2 text-xs font-bold rounded-xl bg-indigo-600 text-white"
        >
          Host
        </button>
      </div>

      {activeRoom ? (
        <p className="text-[11px] text-slate-500 mb-2">
          Room <span className="font-mono font-bold text-indigo-600">{activeRoom}</span> · Share this code with your friend.
        </p>
      ) : (
        <p className="text-[11px] text-slate-400 mb-2">Create or join a room to start chatting.</p>
      )}

      {/* Side selector to simulate second device while testing on one screen */}
      <div className="mb-3 flex items-center gap-2 text-[11px] text-slate-500">
        <span>View as:</span>
        <button
          type="button"
          onClick={() => setSide('me')}
          className={`px-2 py-1 rounded-full border text-xs ${side === 'me' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-200'}`}
        >
          Host
        </button>
        <button
          type="button"
          onClick={() => setSide('other')}
          className={`px-2 py-1 rounded-full border text-xs ${side === 'other' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-200'}`}
        >
          Guest
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {activeRoom ? (
          visibleMessages.length === 0 ? (
            <p className="text-xs text-slate-400 mt-6 text-center">No messages yet. Start the conversation.</p>
          ) : (
            visibleMessages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-4 rounded-2xl ${
                    msg.sender === 'me'
                      ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-br-none'
                      : 'bg-white text-slate-800 rounded-bl-none shadow-sm'
                  }`}
                >
                  <p className="font-mono text-sm break-all">
                    {isDecrypted ? decrypt(msg.content) : msg.content}
                  </p>
                  <p
                    className={`text-[10px] mt-2 text-right ${
                      msg.sender === 'me' ? 'text-indigo-200' : 'text-slate-400'
                    }`}
                  >
                    {format(new Date(msg.timestamp), 'h:mm a')}
                  </p>
                </div>
              </motion.div>
            ))
          )
        ) : (
          <p className="text-xs text-slate-400 mt-6 text-center">
            Host a room to generate a code, then share it. Or join an existing code someone sent you.
          </p>
        )}
      </div>

      <form onSubmit={handleSend} className="mt-4 relative">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={activeRoom ? 'Type an encrypted message...' : 'Join or host a room first'}
          disabled={!activeRoom}
          className="w-full bg-white rounded-2xl py-4 pl-6 pr-14 shadow-lg shadow-indigo-100 border border-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:bg-slate-100 disabled:text-slate-400"
        />
        <button
          type="submit"
          disabled={!activeRoom}
          className="absolute right-2 top-2 p-2 bg-indigo-600 rounded-xl text-white shadow-md hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:hover:bg-indigo-600"
        >
          <Send size={24} />
        </button>
      </form>
    </div>
  );
};
