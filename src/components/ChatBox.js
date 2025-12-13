import React, { useState, useEffect, useRef } from 'react';
import { PaperAirplaneIcon } from '@heroicons/react/24/solid';
import { UserCircleIcon, FaceSmileIcon, ArrowUturnLeftIcon, XMarkIcon } from '@heroicons/react/24/outline';

const ChatBox = ({ messages, onSendMessage, currentUser, socket, messageReactions }) => {
  const [inputMessage, setInputMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(null);
  const [userColors, setUserColors] = useState({});
  const [emojiCategory, setEmojiCategory] = useState('smileys');
  const [replyTo, setReplyTo] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const reactionPickerRef = useRef(null);

  // Organized emoji categories
  const emojiCategories = {
    smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙', '🥲', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴'],
    emotions: ['😭', '😢', '🥺', '😩', '😫', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕'],
    gestures: ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🫀', '🫁', '🦷', '🦴'],
    hearts: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❤️‍🔥', '❤️‍🩹', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'],
    celebration: ['🎉', '🎊', '🎈', '🎁', '🎀', '🎂', '🍰', '🧁', '🥳', '🎆', '🎇', '✨', '🎄', '🎃', '🎗️', '🏆', '🥇', '🥈', '🥉', '⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🎱', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🥅', '⛳', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛼'],
    objects: ['💯', '🔥', '⚡', '💫', '⭐', '🌟', '✨', '💥', '💢', '💨', '💦', '💤', '🕳️', '🎵', '🎶', '🎤', '🎧', '📻', '🎷', '🪗', '🎸', '🎹', '🎺', '🎻', '🪕', '🥁', '🪘', '📱', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '🖲️', '🕹️', '💾', '💿', '📀', '📼', '📷', '📸', '📹', '🎥', '📽️']
  };

  const categoryIcons = {
    smileys: '😊',
    emotions: '😢',
    gestures: '👋',
    hearts: '❤️',
    celebration: '🎉',
    objects: '🔥'
  };

  const quickReactions = ['❤️', '😂', '👍', '🔥', '😮', '🎉'];

  // Predefined color schemes for different users with gradients
  // Predefined color schemes for different users with gradients (Simplified for black/white theme)
  const colorSchemes = [
    { gradient: 'from-gray-700 to-gray-800', avatar: 'bg-gray-800' },
  ];

  // Assign colors to users
  const getUserColor = (userName) => {
    if (!userColors[userName]) {
      const colorIndex = Object.keys(userColors).length % colorSchemes.length;
      setUserColors(prev => ({
        ...prev,
        [userName]: colorSchemes[colorIndex]
      }));
      return colorSchemes[colorIndex];
    }
    return userColors[userName];
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
      if (reactionPickerRef.current && !reactionPickerRef.current.contains(event.target)) {
        setShowReactionPicker(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (inputMessage.trim()) {
      onSendMessage(inputMessage, replyTo);
      setInputMessage('');
      setReplyTo(null);
      setShowEmojiPicker(false);
    }
  };

  const handleEmojiClick = (emoji) => {
    setInputMessage(prev => prev + emoji);
    inputRef.current?.focus();
  };

  const handleReaction = (messageId, emoji) => {
    if (socket) {
      socket.emit('add-reaction', {
        messageId,
        emoji,
        userName: currentUser
      });
    }
    setShowReactionPicker(null);
  };

  const handleReply = (message) => {
    setReplyTo(message);
    inputRef.current?.focus();
  };

  const cancelReply = () => {
    setReplyTo(null);
  };

  const findMessageById = (messageId) => {
    return messages.find(msg => msg.id === messageId);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-full w-full flex flex-col bg-gray-50">
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-4 sm:px-6 lg:px-8 py-4 space-y-3 max-w-4xl mx-auto w-full">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="bg-white p-6 w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-xl border border-gray-200 shadow-sm">
                <UserCircleIcon className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No messages yet</h3>
              <p className="text-gray-500 text-sm">Start the conversation</p>
            </div>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div key={msg.id || index}>
              {msg.type === 'notification' ? (
                // Notification Message
                <div className="flex justify-center my-3">
                  <div className="bg-gray-200 text-gray-600 text-xs px-4 py-1.5 font-medium tracking-wide rounded-full border border-gray-300">
                    {msg.message}
                  </div>
                </div>
              ) : (
                // Regular Message - Professional bubble style
                (() => {
                  const isCurrentUser = msg.userName === currentUser;
                  const userColor = getUserColor(msg.userName);
                  const repliedMessage = msg.replyTo ? findMessageById(msg.replyTo.id) : null;

                  return (
                    <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} animate-fadeIn group mb-2`}>
                      <div className={`max-w-[70%] sm:max-w-[65%] ${isCurrentUser ? 'flex flex-col items-end' : 'flex flex-col items-start'}`}>
                        {/* Username - Only show for other users */}
                        {!isCurrentUser && (
                          <div className="flex items-center gap-1.5 mb-1 px-1">
                            <div className={`w-5 h-5 flex items-center justify-center text-white text-[10px] font-semibold bg-gray-400 rounded-full`}>
                              {msg.userName.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-[11px] font-medium text-gray-500">
                              {msg.userName}
                            </span>
                          </div>
                        )}

                        {/* Message Bubble */}
                        <div className={`${isCurrentUser
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                          : 'bg-white text-gray-900 border border-gray-200 shadow-sm'
                          } px-3.5 py-2.5 rounded-xl ${isCurrentUser ? 'rounded-tr-md' : 'rounded-tl-md'} relative shadow-sm`}>

                          {/* Replied Message Preview */}
                          {msg.replyTo && repliedMessage && (
                            <div className={`mb-2 pl-2 border-l-2 ${isCurrentUser
                              ? 'border-indigo-300 bg-indigo-50'
                              : 'border-gray-300 bg-gray-100'
                              } py-1 pr-2 rounded-r`}>
                              <div className="flex items-center gap-1 mb-0.5">
                                <ArrowUturnLeftIcon className={`h-2.5 w-2.5 ${isCurrentUser ? 'text-indigo-300' : 'text-gray-500'}`} />
                                <span className={`text-[10px] font-medium ${isCurrentUser ? 'text-indigo-200' : 'text-gray-500'}`}>
                                  {repliedMessage.userName}
                                </span>
                              </div>
                              <p className={`text-[11px] ${isCurrentUser ? 'text-indigo-100' : 'text-gray-600'} line-clamp-2`}>
                                {repliedMessage.message}
                              </p>
                            </div>
                          )}

                          {/* Message Content */}
                          <div className="text-[13px] leading-relaxed break-words">
                            {msg.message}
                          </div>
                        </div>

                        {/* Timestamp and Reactions */}
                        <div className={`flex items-center gap-1.5 mt-1 px-1 ${isCurrentUser ? 'flex-row-reverse' : 'flex-row'}`}>
                          <span className="text-[10px] text-gray-500 font-light">
                            {formatTime(msg.timestamp)}
                          </span>

                          {/* Reactions Display */}
                          {messageReactions[msg.id] && Object.keys(messageReactions[msg.id]).length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {Object.entries(messageReactions[msg.id]).map(([emoji, users]) => (
                                <button
                                  key={emoji}
                                  onClick={() => handleReaction(msg.id, emoji)}
                                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs font-medium transition-all duration-200 ${users.includes(currentUser)
                                    ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                                    : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
                                    }`}
                                >
                                  <span className="text-xs">{emoji}</span>
                                  <span className="text-[9px]">{users.length}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Action Buttons - Only for other users' messages */}
                        {!isCurrentUser && (
                          <div className="mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="flex items-center gap-1.5">
                              {/* Reply Button */}
                              <button
                                onClick={() => handleReply(msg)}
                                className="px-2 py-0.5 bg-white/5 hover:bg-white/10 backdrop-blur-sm border border-white/10 rounded-md text-[10px] text-gray-400 hover:text-white transition-all duration-200 font-medium"
                                title="Reply"
                              >
                                <ArrowUturnLeftIcon className="h-2.5 w-2.5 inline mr-0.5" />
                                Reply
                              </button>

                              {/* Reaction Picker */}
                              <div className="relative inline-block">
                                <button
                                  onClick={() => setShowReactionPicker(showReactionPicker === msg.id ? null : msg.id)}
                                  className="px-2 py-0.5 bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded-md text-[10px] text-gray-500 hover:text-gray-900 transition-all duration-200 font-medium"
                                  title="React"
                                >
                                  <FaceSmileIcon className="h-2.5 w-2.5 inline mr-0.5" />
                                  React
                                </button>

                                {/* Modern Reaction Picker Popup */}
                                {showReactionPicker === msg.id && (
                                  <div
                                    ref={reactionPickerRef}
                                    className="absolute mt-1.5 bg-white border border-gray-200 rounded-lg p-1.5 z-50 animate-fadeIn shadow-xl"
                                  >
                                    <div className="flex gap-0.5">
                                      {quickReactions.map((emoji) => (
                                        <button
                                          key={emoji}
                                          onClick={() => handleReaction(msg.id, emoji)}
                                          className="text-xl hover:scale-110 transition-all duration-200 p-1.5 hover:bg-white/10 rounded-md"
                                        >
                                          {emoji}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 bg-white px-4 sm:px-6 lg:px-8 py-4">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          {/* Reply Preview Bar */}
          {replyTo && (
            <div className="mb-2.5 bg-white/5 backdrop-blur-sm border-l-2 border-white rounded-md p-2.5 animate-fadeIn">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <ArrowUturnLeftIcon className="h-3 w-3 text-white flex-shrink-0" />
                    <span className="text-[11px] font-medium text-white">
                      Replying to {replyTo.userName}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 truncate">
                    {replyTo.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={cancelReply}
                  className="p-1 hover:bg-white/10 rounded-lg transition-colors flex-shrink-0"
                >
                  <XMarkIcon className="h-4 w-4 text-gray-400 hover:text-white" />
                </button>
              </div>
            </div>
          )}

          <div className="flex gap-2.5 items-center bg-white border-2 border-gray-100 rounded-xl p-3">
            {/* Emoji Picker Button */}
            <div className="relative" ref={emojiPickerRef}>
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className={`p-1.5 rounded-md transition-all duration-200 ${showEmojiPicker
                  ? 'bg-white text-black'
                  : 'hover:bg-white/10'
                  }`}
                title="Add emoji"
              >
                <FaceSmileIcon className={`h-4 w-4 ${showEmojiPicker ? 'text-black' : 'text-gray-400'}`} />
              </button>

              {/* Modern Emoji Picker Popup */}
              {showEmojiPicker && (
                <div className="absolute bottom-full left-0 mb-2 bg-[#1f2937] border border-white/20 rounded-xl shadow-2xl z-50 animate-fadeIn overflow-hidden">
                  {/* Emoji Categories Header */}
                  <div className="bg-white/5 px-2.5 py-2 border-b border-white/10">
                    <div className="flex gap-0.5 overflow-x-auto scrollbar-hide">
                      {Object.keys(emojiCategories).map((category) => (
                        <button
                          key={category}
                          type="button"
                          onClick={() => setEmojiCategory(category)}
                          className={`px-2.5 py-1.5 rounded-md text-lg transition-all duration-200 flex-shrink-0 ${emojiCategory === category
                            ? 'bg-white text-black scale-105'
                            : 'hover:bg-white/10'
                            }`}
                          title={category}
                        >
                          {categoryIcons[category]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Emoji Grid */}
                  <div className="p-2.5 max-h-60 overflow-y-auto scrollbar-hide">
                    <div className="grid grid-cols-8 gap-0.5">
                      {emojiCategories[emojiCategory].map((emoji, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleEmojiClick(emoji)}
                          className="text-xl hover:scale-110 transition-all duration-200 p-1.5 hover:bg-white/10 rounded-md"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Reactions Footer */}
                  <div className="bg-white/5 px-2.5 py-1.5 border-t border-white/10">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-gray-500 font-medium">Quick:</span>
                      <div className="flex gap-0.5">
                        {quickReactions.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => handleEmojiClick(emoji)}
                            className="text-lg hover:scale-110 transition-all duration-200 p-1 hover:bg-white/10 rounded-md"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input Field */}
            <input
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-2 py-2 bg-transparent border-none focus:outline-none text-[13px] text-gray-900 placeholder-gray-500 font-normal"
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={!inputMessage.trim()}
              className={`px-4 py-2 rounded-lg transition-all duration-200 font-semibold text-xs ${inputMessage.trim()
                ? 'bg-gray-900 hover:bg-black text-white hover:scale-105 active:scale-95'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              title="Send message"
            >
              Send
            </button>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 text-center font-light">
            Press Enter to send
          </p>
        </form>
      </div>
    </div>
  );
};

export default ChatBox;

