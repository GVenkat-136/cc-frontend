import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightIcon, PaintBrushIcon, PuzzlePieceIcon, ShieldCheckIcon, UserIcon, HashtagIcon } from '@heroicons/react/24/outline';

const Home = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [error, setError] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [activeTab, setActiveTab] = useState('join');
  const [roomId, setRoomId] = useState('');

  const generateRoomId = () => {
    return Math.random().toString(36).substring(2, 9);
  };

  const handleCreateAndJoin = () => {
    if (!userName.trim()) {
      setError('Please enter your name');
      return;
    }

    const newRoomId = generateRoomId();
    setIsConnecting(true);
    setTimeout(() => {
      navigate(`/chat/${newRoomId}`, { state: { userName: userName.trim() } });
    }, 500);
  };

  const handleJoinRoom = () => {
    if (!userName.trim()) {
      setError('Please enter your name');
      return;
    }

    if (!roomId.trim()) {
      setError('Please enter a Room ID');
      return;
    }

    setIsConnecting(true);
    setTimeout(() => {
      navigate(`/chat/${roomId.trim()}`, { state: { userName: userName.trim() } });
    }, 500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      if (activeTab === 'create') {
        handleCreateAndJoin();
      } else {
        handleJoinRoom();
      }
    }
  };

  const features = [
    {
      title: 'Real-time Collaboration',
      description: 'Draw, sketch, and brainstorm ideas together on a shared live canvas.',
      icon: <PaintBrushIcon className="h-6 w-6 text-pink-600" />,
      color: 'bg-pink-50 border-pink-100'
    },
    {
      title: 'Multiplayer Games',
      description: 'Challenge friends to Tic-Tac-Toe, Rock Paper Scissors, and more.',
      icon: <PuzzlePieceIcon className="h-6 w-6 text-indigo-600" />,
      color: 'bg-indigo-50 border-indigo-100'
    },
    {
      title: 'Secure & Private',
      description: 'Anonymous chat rooms. No data stored. History vanishes on exit.',
      icon: <ShieldCheckIcon className="h-6 w-6 text-emerald-600" />,
      color: 'bg-emerald-50 border-emerald-100'
    }
  ];

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white">

      {/* Left Side: Content & Features (with Grid Background) */}
      <div className="lg:w-1/2 relative bg-gray-50 flex flex-col justify-center px-4 lg:px-16 py-12 overflow-hidden">
        {/* Grid Pattern Background */}
        <div className="absolute inset-0 z-0 opacity-[0.4]"
          style={{
            backgroundImage: `linear-gradient(#e5e7eb 1px, transparent 1px), linear-gradient(to right, #e5e7eb 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }}
        ></div>

        {/* Radical Gradient Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="relative z-10 max-w-xl mx-auto lg:mx-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-indigo-100 text-xs font-medium text-indigo-600 mb-8 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Live Multiplayer Experience
          </div>

          <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6 tracking-tight leading-[1.1]">
            Connect, Play, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
              Create Together.
            </span>
          </h1>

          <p className="text-lg text-gray-600 mb-10 leading-relaxed">
            More than just chat. Experience a shared digital space where you can draw, play games, and collaborate in real-time. No sign-ups required.
          </p>

          <div className="grid gap-5">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-4 p-4 rounded-2xl bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-indigo-200 transition-colors duration-300 shadow-sm">
                <div className={`p-3 rounded-xl ${feature.color} border border-opacity-20`}>
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-gray-900 font-bold text-base mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="lg:w-1/2 bg-white flex items-center justify-center px-4 lg:px-8 py-12 relative overflow-hidden">
        {/* Subtle colorful blob behind form */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-indigo-50 to-pink-50 rounded-full blur-3xl pointer-events-none opacity-50"></div>

        <div className="w-full max-w-md relative z-10">
          <div className="text-center mb-8 lg:hidden">
            <h2 className="text-2xl font-bold text-gray-900">Join the Fun</h2>
            <p className="text-gray-500">Start chatting in seconds</p>
          </div>

          <div className="bg-white rounded-3xl p-1 shadow-2xl shadow-gray-200/50 border border-gray-100">
            <div className="bg-white rounded-2xl p-6 sm:p-8">
              {/* Header inside card */}
              <div className="text-center mb-10">
                <div className="inline-block p-4 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-5 shadow-lg shadow-indigo-500/20 transform rotate-3 hover:rotate-6 transition-transform">
                  <div className="w-8 h-8 flex items-center justify-center text-white">
                    <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                  </div>
                </div>
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Get Started</h3>
                <p className="text-sm font-medium text-gray-500 mt-2">Join the conversation instantly</p>
              </div>

              {/* Tab Switcher */}
              <div className="grid grid-cols-2 p-1.5 bg-gray-50 border border-gray-100 rounded-xl mb-8">
                <button
                  onClick={() => { setActiveTab('join'); setError(''); }}
                  className={`py-3 text-sm font-bold rounded-lg transition-all duration-300 ${activeTab === 'join'
                    ? 'bg-white text-gray-900 shadow-sm border border-gray-100'
                    : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Join Room
                </button>
                <button
                  onClick={() => { setActiveTab('create'); setError(''); }}
                  className={`py-3 text-sm font-bold rounded-lg transition-all duration-300 ${activeTab === 'create'
                    ? 'bg-white text-gray-900 shadow-sm border border-gray-100'
                    : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Create Room
                </button>
              </div>

              {/* Input Fields */}
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 pl-1">
                    Display Name
                  </label>
                  <div className="relative group">
                    <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => { setUserName(e.target.value); setError(''); }}
                      onKeyPress={handleKeyPress}
                      placeholder="Enter your name"
                      className="w-full bg-gray-50 border-transparent focus:bg-white border-2 focus:border-indigo-500 rounded-2xl pl-12 pr-4 py-4 text-gray-900 placeholder-gray-400 outline-none transition-all duration-200 font-bold"
                      autoFocus
                    />
                  </div>
                </div>

                {activeTab === 'join' && (
                  <div className="animate-fadeIn">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 pl-1">
                      Room ID
                    </label>
                    <div className="relative group">
                      <HashtagIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                      <input
                        type="text"
                        value={roomId}
                        onChange={(e) => { setRoomId(e.target.value); setError(''); }}
                        onKeyPress={handleKeyPress}
                        placeholder="Paste Room ID here"
                        className="w-full bg-gray-50 border-transparent focus:bg-white border-2 focus:border-indigo-500 rounded-2xl pl-12 pr-4 py-4 text-gray-900 placeholder-gray-400 outline-none transition-all duration-200 font-bold"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'create' && (
                  <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl animate-fadeIn flex items-start gap-3">
                    <div className="p-1 bg-indigo-100 rounded-full mt-0.5">
                      <PaintBrushIcon className="h-4 w-4 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-gray-900 text-sm font-semibold">Ready to create?</p>
                      <p className="text-gray-500 text-xs mt-0.5">
                        You'll get a unique Room ID to invite your friends.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm font-medium rounded-xl text-center animate-fadeIn flex items-center justify-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                  {error}
                </div>
              )}

              {/* Action Button */}
              <button
                onClick={activeTab === 'create' ? handleCreateAndJoin : handleJoinRoom}
                disabled={isConnecting}
                className={`w-full mt-6 flex items-center justify-center gap-2 bg-gradient-to-r from-gray-900 to-black hover:from-black hover:to-gray-900 text-white font-bold py-4 rounded-2xl transition-all duration-300 transform active:scale-95 shadow-lg shadow-gray-200 ${isConnecting ? 'opacity-80 cursor-wait' : ''}`}
              >
                {isConnecting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Connecting...
                  </span>
                ) : (
                  <>
                    <span>{activeTab === 'create' ? 'Create & Join' : 'Join Room'}</span>
                    <ArrowRightIcon className="h-5 w-5" />
                  </>
                )}
              </button>

              <div className="mt-8 text-center">
                <p className="text-xs text-gray-400">
                  By joining, you agree to our friendly community guidelines.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
