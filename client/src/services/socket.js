import { io } from 'socket.io-client';

/**
 * Socket.IO singleton. In development Vite proxies `/socket.io` (WebSocket
 * upgrade included) to the API on :5100, so the default is same-origin.
 * Set VITE_SOCKET_URL for split deployments (e.g. https://api.ambra.example).
 */
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || undefined;

let socket = null;

export const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      path: '/socket.io',
      withCredentials: true,
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 15,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 8000,
      timeout: 10_000,
    });
  }

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
};

export default getSocket;
