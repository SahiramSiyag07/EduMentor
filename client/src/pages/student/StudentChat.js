import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { FiSend, FiSearch, FiCircle, FiArrowLeft } from 'react-icons/fi';
import { useSocket } from '../../contexts/SocketContext';
import { useAuth } from '../../contexts/AuthContext';

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const StudentChat = () => {
  const location = useLocation();
  const [conversations, setConversations] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showTeachers, setShowTeachers] = useState(false);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();
  const { sendMessage, sendTyping, socket } = useSocket();

  useEffect(() => {
    fetchConversations();
    fetchTeachers();
  }, []);

  useEffect(() => {
    if (location.state?.teacherId && conversations.length > 0) {
      const existingConv = conversations.find(c => c.user?._id === location.state.teacherId);
      if (existingConv) {
        setSelectedConversation(existingConv);
      } else if (teachers.length > 0) {
        const teacher = teachers.find(t => t._id === location.state.teacherId);
        if (teacher) startNewConversation(teacher);
      }
    }
  }, [location.state, teachers, conversations]);

  useEffect(() => {
    if (socket && selectedConversation) {
      socket.on('newMessage', (message) => {
        if (selectedConversation?.user?._id && 
            (message.sender._id === selectedConversation.user._id || 
             message.recipient._id === selectedConversation.user._id)) {
          setMessages(prev => [...prev, message]);
        }
        fetchConversations();
      });
      return () => socket.off('newMessage');
    }
  }, [socket, selectedConversation]);

  useEffect(() => {
    if (selectedConversation) fetchMessages();
  }, [selectedConversation]);

  useEffect(() => scrollToBottom(), [messages]);

  const fetchConversations = async () => {
    try {
      const response = await axios.get('/api/chat/conversations');
      setConversations(response.data.conversations || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await axios.get('/api/chat/teachers');
      setTeachers(response.data.teachers || []);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const fetchMessages = async () => {
    if (!selectedConversation?.user?._id) return;
    try {
      const response = await axios.get(`/api/chat/messages/${selectedConversation.user._id}`);
      setMessages(response.data.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const response = await axios.post('/api/chat/send', {
        recipient: selectedConversation.user._id,
        content: newMessage.trim(),
        messageType: 'text'
      });
      setMessages(prev => [...prev, response.data.data]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const startNewConversation = (teacher) => {
    setSelectedConversation({ user: teacher, lastMessage: null, unreadCount: 0 });
    setShowTeachers(false);
    setMessages([]);
  };

  const filteredConversations = conversations.filter(conv =>
    conv.user?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;
    if (avatarPath.startsWith('http')) return avatarPath;
    return `${API_URL}${avatarPath}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-subtle dark:bg-dark-surface flex">
      {/* Conversations Sidebar */}
      <div className={`w-full md:w-80 bg-white dark:bg-dark-card border-r border-surface-border dark:border-dark-border flex flex-col ${selectedConversation ? 'hidden md:flex' : ''}`}>
        <div className="p-4 border-b border-surface-border dark:border-dark-border">
          <h2 className="font-display text-heading-3 text-surface-text dark:text-dark-text mb-4">
            Messages
          </h2>
          <div className="relative mb-4">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-textMuted pointer-events-none" size={18} />
            <input
              type="text"
              placeholder="Search..."
              className="input pl-10 pr-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowTeachers(false)}
              className={`flex-1 py-2 px-3 rounded-button text-small font-medium transition-colors ${
                !showTeachers ? 'bg-primary-600 text-white' : 'bg-surface-muted text-surface-textMuted'
              }`}
            >
              Chats ({conversations.length})
            </button>
            <button
              onClick={() => setShowTeachers(true)}
              className={`flex-1 py-2 px-3 rounded-button text-small font-medium transition-colors ${
                showTeachers ? 'bg-primary-600 text-white' : 'bg-surface-muted text-surface-textMuted'
              }`}
            >
              Teachers
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {!showTeachers ? (
            filteredConversations.length > 0 ? (
              filteredConversations.map((conv) => (
                <button
                  key={conv.user?._id}
                  onClick={() => setSelectedConversation(conv)}
                  className={`w-full p-4 text-left border-b border-surface-border dark:border-dark-border hover:bg-surface-subtle dark:hover:bg-dark-border transition-colors ${
                    selectedConversation?.user?._id === conv.user?._id ? 'bg-surface-muted dark:bg-dark-border' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      {conv.user?.avatar ? (
                        <img src={getAvatarUrl(conv.user.avatar)} alt="" className="w-12 h-12 rounded-full object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold">
                          {getInitials(conv.user?.name)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-surface-text dark:text-dark-text truncate">
                          {conv.user?.name}
                        </p>
                        {conv.lastMessage && (
                          <span className="text-tiny text-surface-textMuted">
                            {new Date(conv.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <p className="text-small text-surface-textMuted dark:text-dark-textMuted truncate">
                        {conv.lastMessage?.content || 'Start a conversation'}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="p-8 text-center">
                <p className="text-surface-textMuted">No conversations yet</p>
              </div>
            )
          ) : (
            teachers.map((teacher) => (
              <button
                key={teacher._id}
                onClick={() => startNewConversation(teacher)}
                className="w-full p-4 text-left border-b border-surface-border dark:border-dark-border hover:bg-surface-subtle dark:hover:bg-dark-border transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    {teacher.avatar ? (
                      <img src={getAvatarUrl(teacher.avatar)} alt="" className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold">
                        {getInitials(teacher.name)}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-surface-text dark:text-dark-text">{teacher.name}</p>
                    <p className="text-tiny text-surface-textMuted">{teacher.subjects?.[0]}</p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className={`flex-1 flex flex-col ${!selectedConversation ? 'hidden md:flex' : ''}`}>
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-surface-border dark:border-dark-border bg-white dark:bg-dark-card">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedConversation(null)}
                  className="md:hidden p-2 -ml-2"
                >
                  <FiArrowLeft size={20} />
                </button>
                <div className="relative">
                  {selectedConversation.user?.avatar ? (
                    <img src={getAvatarUrl(selectedConversation.user.avatar)} alt="" className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-medium">
                      {getInitials(selectedConversation.user?.name)}
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-surface-text dark:text-dark-text">
                    {selectedConversation.user?.name}
                  </p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender?._id === user?._id ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`chat-bubble ${
                      msg.sender?._id === user?._id ? 'chat-bubble-sent' : 'chat-bubble-received'
                    }`}
                  >
                    <p>{msg.content}</p>
                    <span className={`text-tiny ${msg.sender?._id === user?._id ? 'text-white/70' : 'text-surface-textMuted'}`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-surface-border dark:border-dark-border bg-white dark:bg-dark-card">
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Type a message..."
                  className="input flex-1"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" disabled={!newMessage.trim()}>
                  <FiSend size={18} />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-surface-textMuted mb-4">Select a conversation to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentChat;
