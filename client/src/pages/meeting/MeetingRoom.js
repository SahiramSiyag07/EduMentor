import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiVideo, FiVideoOff, FiMic, FiMicOff, FiPhone, FiMonitor, FiMessageSquare, FiUsers, FiFile, FiEdit3, FiX, FiClock, FiCalendar, FiAlertCircle, FiLock, FiUnlock } from 'react-icons/fi';
import { useSocket } from '../../contexts/SocketContext';
import { useAuth } from '../../contexts/AuthContext';

// Add CSS styles
const styles = `
  .meeting-container {
    position: relative;
    height: 100vh;
    overflow: hidden;
  }
  
  .video-container {
    position: relative;
    width: 100%;
    height: 100%;
    background: #000;
  }
  
  .video-element {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .meeting-controls {
    position: absolute;
    bottom: 4rem;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 0.5rem;
    background: rgba(0, 0, 0, 0.8);
    padding: 0.75rem;
    border-radius: 2rem;
    backdrop-filter: blur(10px);
    z-index: 20;
    pointer-events: all;
  }
  
  .control-button {
    width: 3rem;
    height: 3rem;
    border-radius: 50%;
    border: none;
    background: rgba(255, 255, 255, 0.2);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
    pointer-events: all;
    z-index: 21;
  }
  
  .control-button:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: scale(1.05);
  }
  
  .control-button:active {
    transform: scale(0.95);
  }
  
  .control-button.mute {
    background: #ef4444;
  }
  
  .control-button.unmute {
    background: #22c55e;
  }
  
  .control-button.video-on {
    background: #22c55e;
  }
  
  .control-button.video-off {
    background: #ef4444;
  }
  
  .control-button.screen-share {
    background: #3b82f6;
  }
  
  .control-button.end-call {
    background: #ef4444;
  }
  
  .control-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  }
  
  .meeting-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    pointer-events: none;
  }
  
  .meeting-overlay > * {
    pointer-events: auto;
  }
  
  .waiting-room-button {
    pointer-events: all;
    z-index: 15;
    position: relative;
  }
  
  .waiting-room-button:disabled {
    pointer-events: none;
  }
`;

const MeetingRoom = () => {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, joinMeeting, leaveMeeting } = useSocket();
  
  // Inject CSS styles
  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.textContent = styles;
    document.head.appendChild(styleElement);
    
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);
  
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isInMeeting, setIsInMeeting] = useState(false);
  const [meetingStarted, setMeetingStarted] = useState(false);
  const [meetingEnded, setMeetingEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [meetingStatus, setMeetingStatus] = useState('loading'); // 'loading', 'not-started', 'active', 'expired'
  
  // Media states
  const [localVideoEnabled, setLocalVideoEnabled] = useState(true);
  const [localAudioEnabled, setLocalAudioEnabled] = useState(true);
  const [screenSharingEnabled, setScreenSharingEnabled] = useState(false);
  
  // UI states
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showFiles, setShowFiles] = useState(false);
  
  // Chat state
  const [chatMessage, setChatMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  
  // Notes state
  const [noteText, setNoteText] = useState('');
  const [notes, setNotes] = useState([]);
  
  // WebRTC refs
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const peerConnectionRef = useRef(null);
  
  useEffect(() => {
    fetchMeeting();
    
    // Update current time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    return () => {
      clearInterval(timeInterval);
      if (isInMeeting) {
        leaveMeeting();
      }
      cleanupMedia();
    };
  }, [meetingId, isInMeeting, leaveMeeting, fetchMeeting]);

  // Update meeting status based on time
  useEffect(() => {
    if (!meeting) return;
    
    const updateMeetingStatus = () => {
      const now = new Date();
      let startTime, endTime;
      
      // Handle both meeting.startTime and booking.startTime
      if (meeting.startTime) {
        startTime = new Date(meeting.startTime);
        endTime = new Date(meeting.endTime);
      } else if (meeting.booking) {
        startTime = new Date(`${meeting.booking.date}T${meeting.booking.startTime}`);
        endTime = new Date(`${meeting.booking.date}T${meeting.booking.endTime}`);
      } else {
        return;
      }
      
      if (now < startTime) {
        setMeetingStatus('not-started');
      } else if (now >= startTime && now < endTime) {
        setMeetingStatus('active');
      } else {
        setMeetingStatus('expired');
      }
    };
    
    updateMeetingStatus();
    const statusInterval = setInterval(updateMeetingStatus, 1000);
    
    return () => clearInterval(statusInterval);
  }, [meeting, currentTime]);

  useEffect(() => {
    if (socket && meeting) {
      const handleUserJoined = (userId) => {
        console.log('User joined:', userId);
      };

      const handleUserLeft = (userId) => {
        console.log('User left:', userId);
      };

      const handleSignal = async ({ signal, senderId }) => {
        if (peerConnectionRef.current) {
          try {
            await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(signal.candidate));
          } catch (error) {
            console.error('Error handling signal:', error);
          }
        }
      };

      socket.on('userJoinedMeeting', handleUserJoined);
      socket.on('userLeftMeeting', handleUserLeft);
      socket.on('meetingSignal', handleSignal);
      
      return () => {
        socket.off('userJoinedMeeting');
        socket.off('userLeftMeeting');
        socket.off('meetingSignal');
      };
    }
  }, [socket, meeting]);

  const fetchMeeting = useCallback(async () => {
    try {
      const response = await axios.get(`/api/meetings/${meetingId}`);
      setMeeting(response.data.meeting);
    } catch (error) {
      console.error('Error fetching meeting:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [meetingId, navigate]);

  // Check if meeting can be joined based on time
  const canJoinMeeting = () => {
    if (!meeting) return false;
    
    const now = new Date();
    let startTime, endTime;
    
    // Handle both meeting.startTime and booking.startTime
    if (meeting.startTime) {
      startTime = new Date(meeting.startTime);
      endTime = new Date(meeting.endTime);
    } else if (meeting.booking) {
      startTime = new Date(`${meeting.booking.date}T${meeting.booking.startTime}`);
      endTime = new Date(`${meeting.booking.date}T${meeting.booking.endTime}`);
    } else {
      return false;
    }
    
    // Allow joining 5 minutes before start time
    const joinTime = new Date(startTime.getTime() - 5 * 60 * 1000);
    
    return now >= joinTime && now < endTime;
  };

  // Get meeting status with detailed information
  const getMeetingStatusInfo = () => {
    if (!meeting) return { status: 'loading', message: 'Loading...', color: 'gray', icon: FiClock };
    
    const now = new Date();
    let startTime, endTime;
    
    // Handle both meeting.startTime and booking.startTime
    if (meeting.startTime) {
      startTime = new Date(meeting.startTime);
      endTime = new Date(meeting.endTime);
    } else if (meeting.booking) {
      startTime = new Date(`${meeting.booking.date}T${meeting.booking.startTime}`);
      endTime = new Date(`${meeting.booking.date}T${meeting.booking.endTime}`);
    } else {
      return { status: 'loading', message: 'Loading...', color: 'gray', icon: FiClock };
    }
    
    if (now < startTime) {
      return {
        status: 'not-started',
        message: 'Meeting Not Started',
        color: 'orange',
        icon: FiLock,
        description: `Meeting starts in ${formatTime(startTime - now)}`
      };
    } else if (now >= startTime && now < endTime) {
      return {
        status: 'active',
        message: 'Meeting Active',
        color: 'green',
        icon: FiUnlock,
        description: `Meeting ends in ${formatTime(endTime - now)}`
      };
    } else {
      return {
        status: 'expired',
        message: 'Meeting Expired',
        color: 'red',
        icon: FiAlertCircle,
        description: `Meeting ended ${formatTime(now - endTime)} ago`
      };
    }
  };

  // Enhanced time formatting
  const formatTime = (milliseconds) => {
    if (milliseconds <= 0) return '0:00';
    
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Format date for display
  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      localStreamRef.current = stream;
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      return stream;
    } catch (error) {
      console.error('Error accessing media devices:', error);
      alert('Unable to access camera and microphone. Please check permissions.');
    }
  };

  const cleanupMedia = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
    
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }
  };

  const joinMeetingRoom = async () => {
    if (!canJoinMeeting()) {
      alert('Meeting is not available at this time. Please check the scheduled time.');
      return;
    }
    
    try {
      await axios.put(`/api/meetings/${meetingId}/join`);
      await initializeMedia();
      setIsInMeeting(true);
      setMeetingStarted(true);
      joinMeeting(meetingId);
      
      // Fetch meeting data
      fetchMeeting();
    } catch (error) {
      console.error('Error joining meeting:', error);
    }
  };

  const endMeeting = async () => {
    setMeetingEnded(true);
    setMeetingStarted(false);
    
    // Stop all media
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
    
    // Leave meeting room
    try {
      await axios.put(`/api/meetings/${meetingId}/leave`);
      leaveMeeting(meetingId);
    } catch (error) {
      console.error('Error ending meeting:', error);
    }
    
    // Show meeting ended message
    setTimeout(() => {
      navigate('/dashboard');
    }, 3000);
  };

  const startMeeting = () => {
    if (!canJoinMeeting()) {
      alert('Meeting cannot be started at this time.');
      return;
    }
    
    joinMeetingRoom();
  };

  const toggleVideo = () => {
    console.log('Toggle video clicked');
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setLocalVideoEnabled(videoTrack.enabled);
        console.log('Video toggled:', videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    console.log('Toggle audio clicked');
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setLocalAudioEnabled(audioTrack.enabled);
        console.log('Audio toggled:', audioTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    try {
      if (screenSharingEnabled) {
        // Stop screen sharing
        const videoTrack = localStreamRef.current.getVideoTracks()[0];
        if (videoTrack) {
          videoTrack.stop();
        }
        
        // Restart camera
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        const cameraVideoTrack = stream.getVideoTracks()[0];
        
        if (peerConnectionRef.current) {
          const sender = peerConnectionRef.current.getSenders().find(
            s => s.track && s.track.kind === 'video'
          );
          if (sender) {
            sender.replaceTrack(cameraVideoTrack);
          }
        }
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        
        setScreenSharingEnabled(false);
      } else {
        // Start screen sharing
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });
        
        const videoTrack = screenStream.getVideoTracks()[0];
        
        if (peerConnectionRef.current) {
          const sender = peerConnectionRef.current.getSenders().find(
            s => s.track && s.track.kind === 'video'
          );
          if (sender) {
            sender.replaceTrack(videoTrack);
          }
        }
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }
        
        // Stop sharing when user ends it
        videoTrack.onended = () => {
          toggleScreenShare();
        };
        
        setScreenSharingEnabled(true);
      }
    } catch (error) {
      console.error('Error toggling screen share:', error);
    }
  };

  const sendChatMessage = async () => {
    console.log('Send chat message clicked');
    if (!chatMessage.trim()) return;
    
    // In a real implementation, this would send via WebSocket
    const newMessage = {
      id: Date.now(),
      user: user.name,
      content: chatMessage,
      timestamp: new Date()
    };
    
    setChatMessages(prev => [...prev, newMessage]);
    setChatMessage('');
  };

  const addNote = async () => {
    console.log('Add note clicked');
    if (!noteText.trim()) return;
    
    try {
      await axios.post(`/api/meetings/${meetingId}/notes`, {
        content: noteText
      });
      
      const newNote = {
        id: Date.now(),
        user: user.name,
        content: noteText,
        timestamp: new Date()
      };
      
      setNotes(prev => [...prev, newNote]);
      setNoteText('');
    } catch (error) {
      console.error('Error adding note:', error);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      await axios.post(`/api/meetings/${meetingId}/upload-file`, formData);
      
      // Refresh files list
      fetchMeeting();
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  if (!isInMeeting) {
    const statusInfo = getMeetingStatusInfo();
    const StatusIcon = statusInfo.icon;
    
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="bg-white rounded-lg p-8 max-w-lg w-full mx-4">
          <div className="text-center mb-6">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
              statusInfo.color === 'green' ? 'bg-green-100' :
              statusInfo.color === 'orange' ? 'bg-orange-100' :
              statusInfo.color === 'red' ? 'bg-red-100' : 'bg-gray-100'
            }`}>
              <StatusIcon className={`${
                statusInfo.color === 'green' ? 'text-green-600' :
                statusInfo.color === 'orange' ? 'text-orange-600' :
                statusInfo.color === 'red' ? 'text-red-600' : 'text-gray-600'
              }`} size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{meeting?.title || 'Meeting Room'}</h2>
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              statusInfo.color === 'green' ? 'bg-green-100 text-green-800' :
              statusInfo.color === 'orange' ? 'bg-orange-100 text-orange-800' :
              statusInfo.color === 'red' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
            }`}>
              {statusInfo.message}
            </div>
          </div>
          
          {meeting && (
            <div className="mb-6 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-gray-600">
                  <FiCalendar className="mr-2" size={16} />
                  <span>Start Time</span>
                </div>
                <span className="font-medium">
                  {meeting.startTime 
                    ? formatDateTime(meeting.startTime)
                    : meeting.booking 
                    ? formatDateTime(`${meeting.booking.date}T${meeting.booking.startTime}`)
                    : 'Not set'
                  }
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-gray-600">
                  <FiCalendar className="mr-2" size={16} />
                  <span>End Time</span>
                </div>
                <span className="font-medium">
                  {meeting.endTime 
                    ? formatDateTime(meeting.endTime)
                    : meeting.booking 
                    ? formatDateTime(`${meeting.booking.date}T${meeting.booking.endTime}`)
                    : 'Not set'
                  }
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-gray-600">
                  <FiClock className="mr-2" size={16} />
                  <span>Current Time</span>
                </div>
                <span className="font-medium">{currentTime.toLocaleTimeString()}</span>
              </div>
              
              <div className={`mt-4 p-3 rounded-lg text-sm ${
                statusInfo.color === 'green' ? 'bg-green-50 text-green-800' :
                statusInfo.color === 'orange' ? 'bg-orange-50 text-orange-800' :
                statusInfo.color === 'red' ? 'bg-red-50 text-red-800' : 'bg-gray-50 text-gray-800'
              }`}>
                <div className="flex items-center">
                  <FiAlertCircle className="mr-2" size={16} />
                  <span>{statusInfo.description}</span>
                </div>
              </div>
              
              {statusInfo.status === 'not-started' && (
                <div className="mt-4 p-3 bg-blue-50 text-blue-800 rounded-lg text-sm">
                  <div className="flex items-center">
                    <FiClock className="mr-2" size={16} />
                    <span>You can join the meeting 5 minutes before start time</span>
                  </div>
                </div>
              )}
            </div>
          )}
          
          <div className="space-y-3">
            <button
              onClick={startMeeting}
              disabled={!canJoinMeeting()}
              className={`waiting-room-button w-full py-3 rounded-lg font-medium transition-colors ${
                statusInfo.status === 'active' && canJoinMeeting()
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {statusInfo.status === 'active' && canJoinMeeting()
                ? 'Join Meeting'
                : statusInfo.status === 'not-started'
                ? 'Meeting Not Started'
                : 'Meeting Expired'
              }
            </button>
            
            {statusInfo.status === 'expired' && (
              <button
                onClick={() => navigate('/dashboard')}
                className="waiting-room-button w-full bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700 transition-colors font-medium"
              >
                Back to Dashboard
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="meeting-container bg-gray-900">
      {/* Meeting Header with Timer */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-gray-800 bg-opacity-90 backdrop-blur-sm p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h3 className="text-white font-semibold">{meeting?.title || 'Meeting'}</h3>
            <div className="flex items-center space-x-2 text-white">
              <FiClock size={16} />
              <span className="text-sm">
                {meetingStarted && !meetingEnded ? (
                  `Meeting Active`
                ) : (
                  `Current Time: ${currentTime.toLocaleTimeString()}`
                )}
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
              meetingStarted && !meetingEnded 
                ? 'bg-green-600 text-white' 
                : meetingStatus === 'not-started'
                ? 'bg-orange-600 text-white'
                : 'bg-red-600 text-white'
            }`}>
              {meetingStarted && !meetingEnded ? 'Live' : getMeetingStatusInfo().message}
            </span>
          </div>
        </div>
      </div>

      {/* Main Video Area */}
      <div className="relative h-full pt-16">
        {/* Remote Video */}
        <div className="video-container h-full">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="video-element"
          />
          <div className="absolute top-4 left-4 text-white">
            <h3 className="text-lg font-semibold">{meeting?.title || 'Meeting'}</h3>
          </div>
        </div>

        {/* Local Video (Picture-in-Picture) */}
        <div className="absolute bottom-24 right-4 w-48 h-36 bg-gray-800 rounded-lg overflow-hidden">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="video-element"
          />
          <div className="absolute bottom-2 left-2 text-white text-xs">
            You
          </div>
        </div>

        {/* Meeting Controls */}
        <div className="meeting-controls">
          {/* Audio Controls */}
          <button
            onClick={toggleAudio}
            className={`control-button ${localAudioEnabled ? 'unmute' : 'mute'}`}
            title={localAudioEnabled ? 'Mute' : 'Unmute'}
          >
            {localAudioEnabled ? <FiMic size={20} /> : <FiMicOff size={20} />}
          </button>
          
          {/* Video Controls */}
          <button
            onClick={toggleVideo}
            className={`control-button ${localVideoEnabled ? 'video-on' : 'video-off'}`}
            title={localVideoEnabled ? 'Turn off video' : 'Turn on video'}
          >
            {localVideoEnabled ? <FiVideo size={20} /> : <FiVideoOff size={20} />}
          </button>
          
          {/* Screen Share */}
          <button
            onClick={toggleScreenShare}
            className={`control-button ${screenSharingEnabled ? 'bg-red-600' : 'screen-share'}`}
            title={screenSharingEnabled ? 'Stop sharing' : 'Share screen'}
            disabled={meetingEnded}
          >
            <FiMonitor size={20} />
          </button>
          
          {/* Chat */}
          <button
            onClick={() => {
              console.log('Chat panel toggled');
              setShowChat(!showChat);
            }}
            className="control-button bg-gray-600"
            title="Chat"
          >
            <FiMessageSquare size={20} />
          </button>
          
          {/* Participants */}
          <button
            onClick={() => {
              console.log('Participants panel toggled');
              setShowParticipants(!showParticipants);
            }}
            className="control-button bg-gray-600"
            title="Participants"
          >
            <FiUsers size={20} />
          </button>
          
          {/* Notes */}
          <button
            onClick={() => {
              console.log('Notes panel toggled');
              setShowNotes(!showNotes);
            }}
            className="control-button bg-gray-600"
            title="Notes"
          >
            <FiEdit3 size={20} />
          </button>
          
          {/* Files */}
          <button
            onClick={() => {
              console.log('Files panel toggled');
              setShowFiles(!showFiles);
            }}
            className="control-button bg-gray-600"
            title="Files"
          >
            <FiFile size={20} />
          </button>
          
          {/* End Meeting */}
          <button
            onClick={() => {
              console.log('End meeting clicked');
              endMeeting();
            }}
            className="control-button end-call"
            title="End meeting"
          >
            <FiPhone size={20} />
          </button>
        </div>

        {/* Meeting Ended Overlay */}
        {meetingEnded && (
          <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 max-w-md w-full text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiAlertCircle className="text-red-600" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Meeting Ended</h3>
              <p className="text-gray-600 mb-4">
                The meeting has ended as scheduled.
              </p>
              {meeting && (
                <div className="text-sm text-gray-500 mb-6 space-y-2">
                  <div>Scheduled End: 
                    {meeting.endTime 
                      ? formatDateTime(meeting.endTime)
                      : meeting.booking 
                      ? formatDateTime(`${meeting.booking.date}T${meeting.booking.endTime}`)
                      : 'Not set'
                    }
                  </div>
                  <div>Current Time: {currentTime.toLocaleString()}</div>
                </div>
              )}
              <div className="text-sm text-gray-500 mb-6">
                Redirecting to dashboard in {Math.floor(3000 / 1000)} seconds...
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Go to Dashboard Now
              </button>
            </div>
          </div>
        )}

        {/* Side Panels */}
        <div className="meeting-overlay absolute top-4 right-4 space-y-2">
          {/* Chat Panel */}
          {showChat && (
            <div className="bg-white rounded-lg shadow-lg w-80 h-96 flex flex-col">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="font-semibold">Chat</h3>
                <button onClick={() => setShowChat(false)}>
                  <FiX size={16} />
                </button>
              </div>
              <div className="flex-1 p-4 overflow-y-auto">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className="mb-2">
                    <div className="font-medium text-sm">{msg.user}</div>
                    <div className="text-gray-700">{msg.content}</div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={sendChatMessage}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                  >
                    Send
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Notes Panel */}
          {showNotes && (
            <div className="bg-white rounded-lg shadow-lg w-80 h-96 flex flex-col">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="font-semibold">Notes</h3>
                <button onClick={() => setShowNotes(false)}>
                  <FiX size={16} />
                </button>
              </div>
              <div className="flex-1 p-4 overflow-y-auto">
                {notes.map((note) => (
                  <div key={note.id} className="mb-3">
                    <div className="font-medium text-sm">{note.user}</div>
                    <div className="text-gray-700 text-sm">{note.content}</div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-gray-200">
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add a note..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
                <button
                  onClick={addNote}
                  className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 w-full"
                >
                  Add Note
                </button>
              </div>
            </div>
          )}

          {/* Files Panel */}
          {showFiles && (
            <div className="bg-white rounded-lg shadow-lg w-80 h-96 flex flex-col">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="font-semibold">Shared Files</h3>
                <button onClick={() => setShowFiles(false)}>
                  <FiX size={16} />
                </button>
              </div>
              <div className="flex-1 p-4 overflow-y-auto">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <FiFile size={32} className="mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">Click to upload files</p>
                  </label>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="text-sm text-gray-500 text-center">
                    No files shared yet
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MeetingRoom;
