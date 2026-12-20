import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config/apiConfig';

let socketInstance = null;
let hadConnectedOnce = false;

export const getSocket = () => {
  const token = localStorage.getItem('scc_access_token');
  if (!token) return null;

  if (!socketInstance) {
    socketInstance = io(SOCKET_URL, {
      auth: { token },
      withCredentials: true,
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });

    socketInstance.on('connect', () => {
      if (hadConnectedOnce) {
        window.dispatchEvent(new CustomEvent('scc:socket-reconnected'));
      }
      hadConnectedOnce = true;
    });
  } else {
    socketInstance.auth = { token };
    if (!socketInstance.connected) {
      socketInstance.connect();
    }
  }

  return socketInstance;
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
    hadConnectedOnce = false;
  }
};
