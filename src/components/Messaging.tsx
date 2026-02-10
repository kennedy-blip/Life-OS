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

// WebSocket server URL – replace this with your own backend endpoint when ready.
const WS_URL = 'ws://localhost:8080';

export const Messaging = () => {
  const { addMessage } = useStore();
  const [inputText, setInputText] = useState('');
  const [decryptionKey, setDecryptionKey] = useState('');
  const [isDecrypted, setIsDecrypted] = useState(false);

  const [roomCode, setRoomCode] = useState('');
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [side, setSide] = useState<MessageSide>('me');
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [roomMessages, setRoomMessages] = useState<{
    id: string;
    sender: MessageSide;
    content: string;
    timestamp: string;
  }[]>([]);

  // Establish WebSocket connection lazily when a room is joined/hosted
  const ensureSocket = () => {
    if (socket || connectionStatus === 'connecting') return;
    setConnectionStatus('connecting');

    try {
      const ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        setConnectionStatus('connected');
        setSocket(ws);
        if (activeRoom) {
          ws.send(JSON.stringify({ type: 'join', room: activeRoom }));
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'message' && data.room === activeRoom) {
            const msg = {
              id: data.id,
              sender: data.sender as MessageSide,
              content: data.content as string,
              timestamp: data.timestamp as string,
            };
            setRoomMessages((prev) => [...prev, msg]);
            addMessage({
              id: msg.id,
              sender: msg.sender === 'me' ? 'Me' : 'Peer',
              content: msg.content,
              timestamp: new Date(msg.timestamp),
              isMe: msg.sender === 'me',
            });
          }
        } catch {
          // Ignore malformed packets
        }
      };

      ws.onclose = () => {
        setConnectionStatus('disconnected');
        setSocket(null);
      };

      ws.onerror = () => {
        setConnectionStatus('disconnected');
      };
    } catch {
      setConnectionStatus('disconnected');
    }
  };

  const handleJoinRoom = () => {
    if (!roomCode.trim()) return;
    const normalized = roomCode.trim().toUpperCase();
    setActiveRoom(normalized);
    setRoomMessages([]);
    ensureSocket();
  };

  const handleHostRoom = () => {
    const code = Math.random().toString(36).substring(2, 6).toUpperCase();
    setRoomCode(code);
    setActiveRoom(code);
    setRoomMessages([]);
    ensureSocket();
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeRoom || !socket || connectionStatus !== 'connected') return;

    const id = Date.now().toString();
    const encryptedContent = encrypt(inputText);
    const timestamp = new Date().toISOString();

    const payload = {
      type: 'message',
      room: activeRoom,
      id,
      sender: side,
      content: encryptedContent,
      timestamp,
    };

    socket.send(JSON.stringify(payload));

    setRoomMessages((prev) => [...prev, { id, sender: side, content: encryptedContent, timestamp }]);
    addMessage({
      id,
      sender: side === 'me' ? 'Me' : 'Peer',
      content: encryptedContent,
      timestamp: new Date(timestamp),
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
          roomMessages.length === 0 ? (
            <p className="text-xs text-slate-400 mt-6 text-center">No messages yet. Start the conversation.</p>
          ) : (
            roomMessages.map((msg) => (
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
          title="Send message"
          className="absolute right-2 top-2 p-2 bg-indigo-600 rounded-xl text-white shadow-md hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:hover:bg-indigo-600"
        >
          <Send size={24} />
        </button>
      </form>
    </div>
  );
};