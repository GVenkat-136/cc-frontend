import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import { ArrowLeftIcon, UserGroupIcon, ClipboardDocumentIcon, CheckIcon, ChatBubbleLeftRightIcon, BellIcon, XMarkIcon, Bars3Icon } from '@heroicons/react/24/outline';
import ChatBox from '../components/ChatBox';
import Canvas from '../components/Canvas';
import TicTacToe from '../components/TicTacToe';
import RockPaperScissors from '../components/RockPaperScissors';
import NumberGuess from '../components/NumberGuess';

const API_URL = process.env.REACT_APP_API_URL;

const ChatRoom = () => {
  const { roomId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const userName = location.state?.userName || 'Anonymous';

  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [userCount, setUserCount] = useState(0);
  const [userList, setUserList] = useState([]);
  const [copied, setCopied] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState('default');
  const [userColors, setUserColors] = useState({});
  const [showNotificationBanner, setShowNotificationBanner] = useState(true);
  const [showSidebar, setShowSidebar] = useState(false);
  const [messageReactions, setMessageReactions] = useState({});
  const [mobileView, setMobileView] = useState('chat'); // 'chat' or 'canvas'
  const [rightTab, setRightTab] = useState('canvas'); // 'canvas' or 'game'

  // Predefined color schemes for different users
  const colorSchemes = [
    'from-blue-500 to-blue-600',
    'from-purple-500 to-purple-600',
    'from-pink-500 to-pink-600',
    'from-green-500 to-green-600',
    'from-yellow-500 to-yellow-600',
    'from-red-500 to-red-600',
    'from-indigo-500 to-indigo-600',
    'from-teal-500 to-teal-600',
    'from-orange-500 to-orange-600',
    'from-cyan-500 to-cyan-600',
  ];

  // Assign colors to users
  const getUserAvatarColor = (userNameToCheck) => {
    if (!userColors[userNameToCheck]) {
      const colorIndex = Object.keys(userColors).length % colorSchemes.length;
      setUserColors(prev => ({
        ...prev,
        [userNameToCheck]: colorSchemes[colorIndex]
      }));
      return 'from-gray-700 to-gray-800';
    }
    return userColors[userNameToCheck];
  };

  useEffect(() => {
    // Check current notification permission (don't request automatically)
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }

    // Initialize socket connection
    const newSocket = io(API_URL);
    setSocket(newSocket);

    // Join the room
    newSocket.emit('join-room', { roomId, userName });

    // Listen for existing messages
    newSocket.on('existing-messages', (existingMessages) => {
      setMessages(existingMessages);
    });

    // Listen for existing reactions
    newSocket.on('existing-reactions', (existingReactions) => {
      setMessageReactions(existingReactions);
    });

    // Listen for new messages
    newSocket.on('receive-message', (message) => {
      setMessages((prevMessages) => [...prevMessages, message]);

      // Show notification if message is from another user
      if (message.userName !== userName && document.hidden) {
        showNotification(message.userName, message.message);
      }
    });

    // Listen for reaction updates
    newSocket.on('reactions-updated', ({ messageId, reactions }) => {
      setMessageReactions((prevReactions) => ({
        ...prevReactions,
        [messageId]: reactions
      }));
    });

    // Listen for user joined notification
    newSocket.on('user-joined', (notification) => {
      setMessages((prevMessages) => [...prevMessages, notification]);
    });

    // Listen for user left notification
    newSocket.on('user-left', (notification) => {
      setMessages((prevMessages) => [...prevMessages, notification]);
    });

    // Listen for user count updates
    newSocket.on('user-count', (count) => {
      setUserCount(count);
    });

    // Listen for user list updates
    newSocket.on('user-list', (users) => {
      setUserList(users);
    });

    // Cleanup on unmount
    return () => {
      newSocket.disconnect();
    };
  }, [roomId, userName]);

  const showNotification = (senderName, messageText) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification(`${senderName} sent a message`, {
        body: messageText,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'chat-message',
        requireInteraction: false
      });

      // Auto-close after 5 seconds
      setTimeout(() => notification.close(), 5000);

      // Focus window when notification is clicked
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        setNotificationPermission(permission);

        if (permission === 'granted') {
          setShowNotificationBanner(false);
          // Show a test notification
          const testNotification = new Notification('Notifications Enabled! 🎉', {
            body: 'You will now receive alerts for new messages',
            icon: '/favicon.ico',
          });
          setTimeout(() => testNotification.close(), 3000);
        } else if (permission === 'denied') {
          // Update banner message if denied
          alert('Notifications were blocked. Please enable them in your browser settings.');
        }
      } catch (error) {
        console.error('Error requesting notification permission:', error);
      }
    } else {
      alert('Your browser does not support notifications.');
    }
  };

  const handleSendMessage = (message, replyTo = null) => {
    if (socket && message.trim()) {
      socket.emit('send-message', {
        roomId,
        message: message.trim(),
        userName,
        replyTo: replyTo ? { id: replyTo.id, userName: replyTo.userName, message: replyTo.message } : null
      });
    }
  };

  const handleCopyRoomId = () => {
    // Fallback method for HTTP connections (works without HTTPS)
    const fallbackCopyTextToClipboard = (text) => {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();

      try {
        document.execCommand('copy');
        textArea.remove();
        return true;
      } catch (err) {
        console.error('Fallback: Could not copy text', err);
        textArea.remove();
        return false;
      }
    };

    // Try modern clipboard API first, then fallback
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(roomId)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => {
          // If modern API fails, use fallback
          if (fallbackCopyTextToClipboard(roomId)) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }
        });
    } else {
      // Use fallback for HTTP connections
      if (fallbackCopyTextToClipboard(roomId)) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleLeaveRoom = () => {
    if (socket) {
      socket.disconnect();
    }
    navigate('/');
  };

  return (
    <div className="h-screen w-screen flex bg-black overflow-hidden">
      {/* Notification Permission Banner - Floating */}
      {notificationPermission !== 'granted' && showNotificationBanner && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-2xl w-full mx-4">
          <div className="bg-black/95 backdrop-blur-xl px-5 py-3 rounded-xl border border-white/20 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 flex-1">
                <BellIcon className="h-4 w-4 text-white" />
                <p className="text-sm text-white font-light">
                  {notificationPermission === 'denied' ? (
                    <>
                      <span className="font-semibold">Notifications blocked.</span> Enable in browser settings
                    </>
                  ) : (
                    <>
                      <span className="font-semibold">Enable notifications</span> for new messages
                    </>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {notificationPermission !== 'denied' && (
                  <button
                    onClick={requestNotificationPermission}
                    className="px-3 py-1.5 bg-white hover:bg-gray-100 text-black text-xs font-semibold transition-all whitespace-nowrap rounded-md"
                  >
                    Enable
                  </button>
                )}
                <button
                  onClick={() => setShowNotificationBanner(false)}
                  className="p-1 hover:bg-white/10 transition-colors rounded-md"
                >
                  <XMarkIcon className="h-4 w-4 text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content - Sidebar + Chat */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setShowSidebar(!showSidebar)}
          className="lg:hidden fixed top-4 left-4 z-40 p-2.5 bg-white text-black rounded-lg shadow-lg transition-all"
        >
          <Bars3Icon className="h-5 w-5 text-black" />
        </button>

        {/* Mobile User Count Badge */}
        <div className="lg:hidden fixed top-4 right-4 z-40 flex items-center gap-1.5 px-2.5 py-1.5 bg-white text-black rounded-full shadow-lg">
          <UserGroupIcon className="h-3.5 w-3.5 text-black" />
          <span className="text-xs font-semibold text-black">{userCount}</span>
        </div>

        {/* Overlay for mobile */}
        {showSidebar && (
          <div
            className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-30"
            onClick={() => setShowSidebar(false)}
          />
        )}

        {/* Users Sidebar */}
        <div className={`${showSidebar ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:relative z-40 lg:z-0 w-80 bg-black border-r border-white/10 flex-col flex h-full transition-transform duration-300 ease-in-out`}>
          {/* Close button for mobile */}
          <button
            onClick={() => setShowSidebar(false)}
            className="lg:hidden absolute top-4 right-4 p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <XMarkIcon className="h-6 w-6 text-white" />
          </button>

          {/* Sidebar Header */}
          <div className="p-5 border-b border-white/10">
            <div className="mb-3">
              <h1 className="text-xl font-bold text-white mb-1">Global Chat</h1>
              <p className="text-xs text-gray-400">Welcome, <span className="text-white font-medium">{userName}</span></p>
            </div>
            <div className="flex items-center justify-between bg-white/5 px-3 py-2.5 rounded-lg border border-white/10">
              <div className="flex items-center gap-2">
                <UserGroupIcon className="h-4 w-4 text-white" />
                <span className="text-xs font-medium text-white">
                  {userCount} Online
                </span>
              </div>
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
            </div>
          </div>

          {/* Users List */}
          <div className="flex-1 overflow-y-auto scrollbar-hide p-3 space-y-1">
            <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2">Active Users</p>
            {userList.map((user) => {
              const userColor = getUserAvatarColor(user.name);
              return (
                <div
                  key={user.id}
                  className="flex items-center gap-2.5 p-2.5 hover:bg-white/5 rounded-lg transition-all duration-200 group cursor-pointer"
                >
                  {/* Avatar */}
                  <div className={`w-9 h-9 bg-white/10 flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 rounded-full shadow-md group-hover:scale-105 transition-transform`}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>

                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-white truncate">
                        {user.name}
                      </p>
                      {user.name === userName && (
                        <span className="text-[10px] bg-white text-black px-1.5 py-0.5 font-bold flex-shrink-0 rounded-full">
                          YOU
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <div className="w-1 h-1 bg-green-400 rounded-full"></div>
                      <span className="text-[10px] text-gray-500 font-light">Active</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Exit Button at Bottom */}
          <div className="p-3 border-t border-white/10">
            <button
              onClick={handleLeaveRoom}
              className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold py-2.5 px-4 rounded-lg transition-all duration-200"
              title="Exit Chat"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span className="text-sm">Exit Chat</span>
            </button>
          </div>
        </div>

        {/* Mobile View Toggle Buttons */}
        <div className="lg:hidden fixed bottom-4 left-1/2 transform -translate-x-1/2 z-40 flex gap-2 bg-black border border-white/20 rounded-full p-1 shadow-lg">
          <button
            onClick={() => setMobileView('chat')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${mobileView === 'chat' ? 'bg-white text-black' : 'text-white'
              }`}
          >
            Chat
          </button>
          <button
            onClick={() => setMobileView('canvas')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${mobileView === 'canvas' ? 'bg-white text-black' : 'text-white'
              }`}
          >
            Canvas
          </button>
        </div>

        {/* Chat Area - Hidden on mobile when canvas is active */}
        <div className={`${mobileView === 'chat' ? 'flex' : 'hidden'} lg:flex flex-1 overflow-hidden`}>
          <ChatBox
            messages={messages}
            onSendMessage={handleSendMessage}
            currentUser={userName}
            socket={socket}
            messageReactions={messageReactions}
          />
        </div>
      </div>

      {/* Right Panel with Tabs - Hidden on mobile when chat is active */}
      <div className={`${mobileView === 'canvas' ? 'flex' : 'hidden'} lg:flex lg:w-96 xl:w-[500px] flex-col overflow-hidden border-l border-white/10`}>
        {/* Tab Navigation */}
        <div className="flex border-b border-white/10 bg-black">
          <button
            onClick={() => setRightTab('canvas')}
            className={`flex-1 px-3 py-3 text-xs font-semibold transition-all ${rightTab === 'canvas'
              ? 'bg-white/10 text-white border-b-2 border-white'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
          >
            Canvas
          </button>
          <button
            onClick={() => setRightTab('tictactoe')}
            className={`flex-1 px-3 py-3 text-xs font-semibold transition-all ${rightTab === 'tictactoe'
              ? 'bg-white/10 text-white border-b-2 border-white'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
          >
            Tic-Tac-Toe
          </button>
          <button
            onClick={() => setRightTab('rps')}
            className={`flex-1 px-3 py-3 text-xs font-semibold transition-all ${rightTab === 'rps'
              ? 'bg-white/10 text-white border-b-2 border-white'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
          >
            RPS
          </button>
          <button
            onClick={() => setRightTab('numguess')}
            className={`flex-1 px-2 py-3 text-xs font-semibold transition-all ${rightTab === 'numguess'
              ? 'bg-white/10 text-white border-b-2 border-white'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
          >
            Number
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-hidden">
          {rightTab === 'canvas' && <Canvas socket={socket} />}
          {rightTab === 'tictactoe' && <TicTacToe socket={socket} userName={userName} />}
          {rightTab === 'rps' && <RockPaperScissors socket={socket} userName={userName} />}
          {rightTab === 'numguess' && <NumberGuess socket={socket} userName={userName} />}
        </div>
      </div>
    </div>
  );
};

export default ChatRoom;
