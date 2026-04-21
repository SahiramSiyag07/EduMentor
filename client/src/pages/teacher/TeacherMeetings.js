import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiVideo, FiCalendar, FiClock, FiUsers, FiEye, FiPlus } from 'react-icons/fi';
import TimeAgo from 'react-timeago';

const TeacherMeetings = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const response = await axios.get('/api/meetings/my-meetings');
      setMeetings(response.data.meetings);
    } catch (error) {
      console.error('Error fetching meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'ongoing':
        return 'bg-green-100 text-green-800';
      case 'ended':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const canJoinMeeting = (meeting) => {
    if (meeting.status !== 'scheduled' && meeting.status !== 'ongoing') return false;
    
    const now = new Date();
    const meetingTime = new Date(meeting.startTime);
    const timeDiff = meetingTime - now;
    
    // Allow joining 5 minutes before start time
    return timeDiff <= 5 * 60 * 1000;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Meetings</h1>
        <p className="text-gray-600">Host and manage your video sessions</p>
      </div>

      {/* Create Meeting Button */}
      <div className="flex justify-end">
        <Link 
          to="/dashboard/teacher/create-meeting"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center"
        >
          <FiPlus className="mr-2" size={16} />
          Create Meeting
        </Link>
      </div>

      {/* Meetings List */}
      <div className="space-y-4">
        {meetings.length > 0 ? (
          meetings.map((meeting) => (
            <div key={meeting._id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{meeting.title}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(meeting.status)}`}>
                        {meeting.status}
                      </span>
                      {meeting.host._id === meeting.participants[0]?.user && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          Host
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                      <div className="flex items-center">
                        <FiCalendar className="mr-2" size={16} />
                        <span>{new Date(meeting.startTime).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center">
                        <FiClock className="mr-2" size={16} />
                        <span>{new Date(meeting.startTime).toLocaleTimeString()}</span>
                      </div>
                      <div className="flex items-center">
                        <FiUsers className="mr-2" size={16} />
                        <span>{meeting.participants.length} participants</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 mb-3">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm mr-2">
                          {meeting.host.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{meeting.host.name}</p>
                          <p className="text-xs text-gray-500">Host</p>
                        </div>
                      </div>
                    </div>

                    {meeting.booking && (
                      <div className="text-sm text-gray-600 mb-3">
                        <p className="font-medium mb-1">Related Booking:</p>
                        <p>Subject: {meeting.booking.subject}</p>
                        <p>Student: {meeting.booking.student?.name}</p>
                      </div>
                    )}

                    {/* Participants */}
                    {meeting.participants.length > 1 && (
                      <div className="text-sm text-gray-600 mb-3">
                        <p className="font-medium mb-1">Participants:</p>
                        <div className="flex flex-wrap gap-2">
                          {meeting.participants.map((participant, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-1 bg-gray-100 rounded text-xs">
                              {participant.user.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="text-xs text-gray-500">
                      Created <TimeAgo date={meeting.createdAt} />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-3 mt-4 pt-4 border-t border-gray-200">
                  {canJoinMeeting(meeting) ? (
                    <Link
                      to={`/meeting/${meeting._id}`}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium inline-flex items-center"
                    >
                      <FiVideo className="mr-2" size={16} />
                      Join Meeting
                    </Link>
                  ) : meeting.status === 'scheduled' ? (
                    <button
                      disabled
                      className="bg-gray-300 text-gray-500 px-4 py-2 rounded-lg cursor-not-allowed text-sm font-medium inline-flex items-center"
                    >
                      <FiVideo className="mr-2" size={16} />
                      Not Available Yet
                    </button>
                  ) : (
                    <button
                      disabled
                      className="bg-gray-300 text-gray-500 px-4 py-2 rounded-lg cursor-not-allowed text-sm font-medium inline-flex items-center"
                    >
                      <FiVideo className="mr-2" size={16} />
                      Meeting Ended
                    </button>
                  )}

                  <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium inline-flex items-center">
                    <FiEye className="mr-2" size={16} />
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <FiVideo size={48} className="mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No meetings found</h3>
            <p className="text-gray-600 mb-4">
              You don't have any scheduled meetings yet
            </p>
            <Link
              to="/teacher/bookings"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-block"
            >
              View Bookings
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherMeetings;
