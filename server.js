import { WebSocketServer } from 'ws';

const PORT = process.env.WS_PORT || 8080;

const wss = new WebSocketServer({ port: Number(PORT) });

const rooms = new Map(); // roomCode -> Set of sockets

wss.on('connection', (socket) => {
  socket.currentRoom = null;

  socket.on('message', (raw) => {
    try {
      const data = JSON.parse(raw.toString());

      if (data.type === 'join' && data.room) {
        const roomCode = String(data.room).toUpperCase();
        if (socket.currentRoom && rooms.has(socket.currentRoom)) {
          rooms.get(socket.currentRoom).delete(socket);
        }
        socket.currentRoom = roomCode;
        if (!rooms.has(roomCode)) rooms.set(roomCode, new Set());
        rooms.get(roomCode).add(socket);
        return;
      }

      if (data.type === 'message' && socket.currentRoom) {
        const roomCode = socket.currentRoom;
        const payload = {
          type: 'message',
          room: roomCode,
          id: data.id || Date.now().toString(),
          sender: data.sender || 'other',
          content: data.content || '',
          timestamp: data.timestamp || new Date().toISOString(),
        };

        const members = rooms.get(roomCode) || new Set();
        for (const client of members) {
          if (client.readyState === 1) {
            client.send(JSON.stringify(payload));
          }
        }
      }
    } catch (err) {
      console.error('Invalid message', err);
    }
  });

  socket.on('close', () => {
    if (socket.currentRoom && rooms.has(socket.currentRoom)) {
      rooms.get(socket.currentRoom).delete(socket);
    }
  });
});

console.log(`WebSocket server running on ws://localhost:${PORT}`);
