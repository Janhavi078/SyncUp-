import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import useStore from '../store/useStore';

export function useSockets() {
  const socketRef = useRef(null);
  const { token, addNotification } = useStore();

  useEffect(() => {
    if (!token) return;

    const socket = io(process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket'],
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('[WS] connected:', socket.id);
    });

    // Application status update
    socket.on('application:update', (data) => {
      const msg = `Your application for "${data.jobTitle}" is now ${data.status}`;
      addNotification({ id: Date.now(), type: 'application', message: msg, time: new Date() });
      toast(msg, {
        icon: data.status === 'accepted' ? '🎉' : '📋',
        style: {
          background: '#161b27',
          color: '#e2e8f0',
          border: '1px solid #1e2535',
        },
      });
    });

    // New job posted (for applicants)
    socket.on('job:new', (data) => {
      const msg = `New job: ${data.title} at ${data.company}`;
      addNotification({ id: Date.now(), type: 'job', message: msg, time: new Date() });
    });

    socket.on('disconnect', () => console.log('[WS] disconnected'));

    return () => {
      socket.disconnect();
    };
  }, [token]);

  return { socket: socketRef.current };
}
