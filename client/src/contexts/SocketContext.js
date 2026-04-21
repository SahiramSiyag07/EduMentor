import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user, isAuthenticated } = useAuth();

  const sendMessage = useCallback((recipientId, message) => {
    if (socket && recipientId) {
      socket.emit('sendMessage', { recipientId, message });
    }
  }, [socket]);

  const sendTyping = useCallback((recipientId, isTyping) => {
    if (socket && user && user._id && recipientId) {
      socket.emit('typing', { recipientId, userId: user._id, isTyping });
    }
  }, [socket, user]);

  const joinMeeting = useCallback((meetingId) => {
    if (socket) {
      socket.emit('joinMeeting', meetingId);
    }
  }, [socket]);

  const leaveMeeting = useCallback((meetingId) => {
    if (socket) {
      socket.emit('leaveMeeting', meetingId);
    }
  }, [socket]);

  const sendMeetingSignal = useCallback((meetingId, signal) => {
    if (socket) {
      socket.emit('meetingSignal', { meetingId, signal });
    }
  }, [socket]);

  const broadcastUserStats = useCallback(async () => {
    console.log('Broadcasting user stats request');
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) {
      const newSocket = io('http://localhost:5000', {
        auth: {
          token: localStorage.getItem('token')
        }
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [isAuthenticated, user]);

  const value = {
    socket: socket || null,
    sendMessage: sendMessage || (() => {}),
    sendTyping: sendTyping || (() => {}),
    joinMeeting: joinMeeting || (() => {}),
    leaveMeeting: leaveMeeting || (() => {}),
    sendMeetingSignal: sendMeetingSignal || (() => {})
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
