import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

const Home = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [error, setError] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = async () => {
    if (!userName.trim()) {
      setError('Please enter your name');
      return;
    }

    setIsConnecting(true);
    // Navigate to global chat room
    setTimeout(() => {
      navigate('/chat/global', { state: { userName: userName.trim() } });
    }, 500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleConnect();
    }
  };

  const features = [
    {
      title: 'Global Broadcast',
      description: 'Connect instantly to a worldwide chat room with everyone online'
    },
    {
      title: 'Lightning Fast',
      description: 'Real-time messaging powered by Socket.io for instant communication'
    },
    {
      title: 'Secure & Private',
      description: 'Anonymous chat with no data storage. Messages exist only in memory'
    }
  ];

  return (
    <div className="min-h-screen w-full bg-black flex items-stretch overflow-hidden relative">
      {/* Background effects - subtle white glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Left Side - About Section */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center p-8 xl:p-12 relative z-10">
        <div className="max-w-lg">
          {/* Heading */}
          <h1 className="text-5xl xl:text-6xl font-bold text-white mb-4 leading-tight tracking-tight">
            Chat with the
            <br />
            <span className="text-white underline decoration-white/30 underline-offset-4">World</span>
          </h1>

          <p className="text-base text-gray-400 mb-8 leading-relaxed">
            Join the global conversation. No sign-ups, no hassle. Just enter your name and start chatting instantly with people around the world.
          </p>

          {/* Features */}
          <div className="space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="border-l-2 border-white/50 pl-4">
                <h3 className="text-white font-semibold text-base mb-1">
                  {feature.title}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Connect Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 lg:p-12 relative z-10">
        <div className="w-full max-w-md">
          {/* Mobile Header */}
          <div className="lg:hidden text-center mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3 tracking-tight">
              <span className="text-white">Global Chat</span>
            </h1>
            <p className="text-gray-400 text-base">
              Connect with everyone, instantly
            </p>
          </div>

          {/* Main Card */}
          <div className="bg-black rounded-2xl border border-white/20 overflow-hidden shadow-2xl shadow-white/5">
            {/* Form Content */}
            <div className="p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-white mb-2">
                Ready to Connect?
              </h2>
              <p className="text-gray-400 text-sm mb-6">
                Enter your name and join the global conversation
              </p>

              {/* Name Input */}
              <div className="mb-5">
                <label htmlFor="userName" className="block text-sm font-semibold text-white mb-2 tracking-wide">
                  Your Name
                </label>
                <input
                  id="userName"
                  type="text"
                  value={userName}
                  onChange={(e) => {
                    setUserName(e.target.value);
                    setError('');
                  }}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 bg-black border-2 border-white/20 focus:border-white rounded-xl outline-none transition-all duration-200 text-sm font-medium text-white placeholder-gray-500"
                  autoFocus
                />
              </div>

              {error && (
                <div className="mb-5 p-3 bg-white/10 border border-white/20 text-white text-sm font-medium rounded-xl">
                  {error}
                </div>
              )}

              {/* Connect Button */}
              <button
                onClick={handleConnect}
                disabled={isConnecting}
                className={`w-full flex items-center justify-center gap-2 bg-white hover:bg-gray-200 text-black font-bold py-3 px-6 rounded-xl transition-all duration-200 ${isConnecting ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
              >
                {isConnecting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-base">Connecting...</span>
                  </>
                ) : (
                  <>
                    <span className="text-sm font-semibold tracking-wide">Connect Now</span>
                    <ArrowRightIcon className="h-5 w-5" />
                  </>
                )}
              </button>

              {/* Info Text */}
              <div className="mt-6 pt-6 border-t border-white/10">
                <p className="text-center text-sm text-gray-500 tracking-wide">
                  Join users from around the world
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-6">
            <div className="flex items-center justify-center gap-4 text-sm text-gray-500 tracking-wide">
              <span>Secure</span>
              <span>•</span>
              <span>Anonymous</span>
              <span>•</span>
              <span>Instant</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

