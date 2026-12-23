import http from 'http';
import { Server } from 'socket.io';
import app, { ensureDBReady } from './app.js';

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

app.set('io', io);

io.on('connection', (socket) => {
  socket.emit('connected', { message: 'Real-time STEMkrit sync active' });
});

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    const dbInfo = await ensureDBReady();
    server.listen(PORT, () => {
      console.log(`STEMkrit Real-Time API running on http://localhost:${PORT} (${dbInfo.mode}: ${dbInfo.host})`);
    });
  } catch (err) {
    console.error('Server startup failed:', err);
    process.exit(1);
  }
}

start();
