import { io } from 'socket.io-client';

const isLocalDev =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const socket = isLocalDev
  ? io('/', {
      autoConnect: true,
      transports: ['websocket', 'polling'],
    })
  : null;
