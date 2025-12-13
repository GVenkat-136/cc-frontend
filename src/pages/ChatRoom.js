import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import {
  ArrowLeftIcon,
  UserGroupIcon,
  ClipboardDocumentIcon,
  CheckIcon,
  ChatBubbleLeftRightIcon,
  PaintBrushIcon,
  PuzzlePieceIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';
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
  const [userColors, setUserColors] = useState({});
  const [showSidebar, setShowSidebar] = useState(false);
  const [messageReactions, setMessageReactions] = useState({});

  // Navigation State
  const [activeView, setActiveView] = useState('chat'); // 'chat' | 'canvas' | 'games'
  const [activeGame, setActiveGame] = useState('tictactoe'); // 'tictactoe' | 'rps' | 'numguess'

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
    const textToCopy = roomId;

    // Fallback method for HTTP connections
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

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => {
          if (fallbackCopyTextToClipboard(textToCopy)) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }
        });
    } else {
      if (fallbackCopyTextToClipboard(textToCopy)) {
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
    <div className="h-screen w-screen flex bg-gray-50 text-gray-900 overflow-hidden font-sans selection:bg-indigo-500/30">

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 z-50 flex items-center justify-between px-4">
        <button onClick={() => setShowSidebar(true)} className="p-2 hover:bg-white/5 rounded-lg">
          <Bars3Icon className="h-6 w-6 text-gray-400" />
        </button>
        <span className="font-semibold text-sm">Room: {roomId}</span>
        <div className="flex items-center gap-2">
          <UserGroupIcon className="h-5 w-5 text-gray-400" />
          <span className="text-sm font-medium">{userCount}</span>
        </div>
      </div>

      {/* Sidebar (Users & Room Info) */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out
        ${showSidebar ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        lg:relative lg:flex flex-col shadow-xl lg:shadow-none
      `}>
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              ChitChat
            </h1>
            <button onClick={() => setShowSidebar(false)} className="lg:hidden p-1 hover:bg-white/5 rounded-lg">
              <XMarkIcon className="h-6 w-6 text-gray-400" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Current Room</p>
              <div className="flex items-center justify-between gap-2 group cursor-pointer" onClick={handleCopyRoomId} title="Click to copy">
                <code className="text-sm font-mono text-indigo-400 truncate">{roomId}</code>
                <div className="p-1.5 rounded-md hover:bg-white/10 transition-colors">
                  {copied ? <CheckIcon className="h-4 w-4 text-green-400" /> : <ClipboardDocumentIcon className="h-4 w-4 text-gray-500 group-hover:text-white" />}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
                  <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-20"></div>
                </div>
                <span className="text-sm font-medium text-gray-500">Online Users</span>
              </div>
              <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-600 font-medium">
                {userCount}
              </span>
            </div>
          </div>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-1 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent hover:scrollbar-thumb-gray-300">
          {userList.map((user) => (
            <div key={user.id} className="px-4 py-2 hover:bg-gray-50 transition-colors cursor-default group">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${getUserAvatarColor(user.name)} flex items-center justify-center text-xs font-bold shadow-lg`}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 truncate group-hover:text-gray-900 transition-colors">
                      {user.name}
                    </span>
                    {user.name === userName && (
                      <span className="text-[10px] uppercase font-bold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">
                        You
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-200 bg-white">
          <button
            onClick={handleLeaveRoom}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-semibold rounded-xl transition-all border border-red-500/20 hover:border-red-500/30"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Leave Room</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-gray-50 relative pt-16 lg:pt-0">

        {/* Navigation Tabs (Top) */}
        <div className="h-14 border-b border-gray-200 flex items-center px-4 md:px-6 gap-6 bg-white/50 backdrop-blur-xl sticky top-0 z-30">
          <button
            onClick={() => setActiveView('chat')}
            className={`h-full flex items-center gap-2 text-sm font-medium border-b-2 transition-all px-2 ${activeView === 'chat'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
          >
            <ChatBubbleLeftRightIcon className="h-4 w-4" />
            <span>Chat</span>
          </button>
          <button
            onClick={() => setActiveView('canvas')}
            className={`h-full flex items-center gap-2 text-sm font-medium border-b-2 transition-all px-2 ${activeView === 'canvas'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
          >
            <PaintBrushIcon className="h-4 w-4" />
            <span>Canvas</span>
          </button>
          <button
            onClick={() => setActiveView('games')}
            className={`h-full flex items-center gap-2 text-sm font-medium border-b-2 transition-all px-2 ${activeView === 'games'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
          >
            <PuzzlePieceIcon className="h-4 w-4" />
            <span>Games</span>
          </button>
        </div>

        {/* View Content */}
        <div className="flex-1 overflow-hidden relative">

          {/* Chat View */}
          <div className={`absolute inset-0 transition-opacity duration-300 ${activeView === 'chat' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
            {socket && (
              <ChatBox
                messages={messages}
                onSendMessage={handleSendMessage}
                currentUser={userName}
                socket={socket}
                messageReactions={messageReactions}
              />
            )}
          </div>

          {/* Canvas View */}
          <div className={`absolute inset-0 bg-gray-50 transition-opacity duration-300 ${activeView === 'canvas' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
            {socket && <Canvas socket={socket} />}
          </div>

          {/* Games View */}
          <div className={`absolute inset-0 bg-gray-50 flex flex-col transition-opacity duration-300 ${activeView === 'games' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
            <div className="w-full flex justify-center p-4 border-b border-gray-200">
              <div className="flex p-1 bg-white border border-gray-200 rounded-lg">
                <button
                  onClick={() => setActiveGame('tictactoe')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeGame === 'tictactoe' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Tic-Tac-Toe
                </button>
                <button
                  onClick={() => setActiveGame('rps')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeGame === 'rps' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Rock Paper Scissors
                </button>
                <button
                  onClick={() => setActiveGame('numguess')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeGame === 'numguess' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Number Guess
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col">
              <div className="w-full h-full flex flex-col bg-white overflow-hidden relative">
                {/* Background blur/glow effect */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

                {socket && (
                  <>
                    {activeGame === 'tictactoe' && <TicTacToe socket={socket} userName={userName} />}
                    {activeGame === 'rps' && <RockPaperScissors socket={socket} userName={userName} />}
                    {activeGame === 'numguess' && <NumberGuess socket={socket} userName={userName} />}
                  </>
                )}
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default ChatRoom;
