import React, { useState, useEffect, useRef } from 'react';
import { TrophyIcon } from '@heroicons/react/24/solid';

const DialGame = ({ socket, userName }) => {
    const [selectedNumber, setSelectedNumber] = useState(null);
    const [playerSelections, setPlayerSelections] = useState({});
    const [isSpinning, setIsSpinning] = useState(false);
    const [currentNumber, setCurrentNumber] = useState(1);
    const [winningNumber, setWinningNumber] = useState(null);
    const [winners, setWinners] = useState([]);
    const [timeLeft, setTimeLeft] = useState(10);
    const [roundNumber, setRoundNumber] = useState(0);
    const [hasSelected, setHasSelected] = useState(false);

    const dialRef = useRef(null);

    useEffect(() => {
        if (!socket) return;

        // Listen for game selections updates
        socket.on('game-selections-updated', (selections) => {
            setPlayerSelections(selections);
        });

        // Listen for game results
        socket.on('game-result', ({ round, winningNumber: num, winners: w }) => {
            setRoundNumber(round);
            spinToNumber(num);
            setWinners(w);
            setTimeLeft(10); // Reset timer
            setHasSelected(false); // Allow new selection for next round
            setSelectedNumber(null); // Clear selection
            setPlayerSelections({}); // Clear all player selections
        });

        return () => {
            socket.off('game-selections-updated');
            socket.off('game-result');
        };
    }, [socket]);

    // Countdown timer
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) return 10;
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const spinToNumber = (targetNumber) => {
        setIsSpinning(true);
        setWinningNumber(null); // Clear previous winner
        let spins = 0;
        const maxSpins = 20; // Number of rapid changes

        const spinInterval = setInterval(() => {
            setCurrentNumber(Math.floor(Math.random() * 6) + 1);
            spins++;

            if (spins >= maxSpins) {
                clearInterval(spinInterval);
                setCurrentNumber(targetNumber);
                setIsSpinning(false);
                // Delay showing winner until animation completes
                setTimeout(() => {
                    setWinningNumber(targetNumber);
                }, 500);
            }
        }, 100);
    };

    const handleSelectNumber = (number) => {
        if (hasSelected) return; // Prevent changing selection

        setSelectedNumber(number);
        setHasSelected(true);
        if (socket) {
            socket.emit('select-number', {
                selectedNumber: number,
                userName: userName || 'Anonymous'
            });
        }
    };

    const numbers = [1, 2, 3, 4, 5, 6];
    const numberColors = {
        1: 'from-red-500 to-red-600',
        2: 'from-blue-500 to-blue-600',
        3: 'from-green-500 to-green-600',
        4: 'from-yellow-500 to-yellow-600',
        5: 'from-purple-500 to-purple-600',
        6: 'from-pink-500 to-pink-600'
    };

    // Count selections per number
    const selectionCounts = {};
    numbers.forEach(num => selectionCounts[num] = 0);
    Object.values(playerSelections).forEach(({ selectedNumber: num }) => {
        if (num) selectionCounts[num]++;
    });

    return (
        <div className="h-full w-full flex flex-col bg-black">
            {/* Header */}
            <div className="border-b border-white/10 bg-black px-4 py-3">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-white">Spinning Dial Game</h2>
                        <p className="text-xs text-gray-400">Round #{roundNumber}</p>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-white">{timeLeft}s</div>
                        <div className="text-[10px] text-gray-400">Next Spin</div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto scrollbar-hide p-4 space-y-4">
                {/* Spinning Dial - Realistic Dice */}
                <div className="flex items-center justify-center">
                    <div className="relative" style={{ perspective: '800px' }}>
                        <div
                            ref={dialRef}
                            className={`w-32 h-32 bg-gradient-to-br from-gray-100 to-white flex items-center justify-center shadow-2xl border border-gray-300 ${isSpinning ? 'dice-tumble' : ''
                                }`}
                            style={{
                                borderRadius: '12px',
                                transform: isSpinning ? '' : 'rotateX(-15deg) rotateY(20deg)',
                                transition: isSpinning ? 'none' : 'transform 0.5s ease-out',
                                boxShadow: '0 20px 60px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.8)'
                            }}
                        >
                            <div className="text-7xl font-bold text-black" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.1)' }}>
                                {currentNumber}
                            </div>
                        </div>            </div>
                    {winningNumber && !isSpinning && (
                        <div className="absolute -top-2 -right-2 bg-white text-black rounded-full p-2">
                            <TrophyIcon className="h-6 w-6" />
                        </div>
                    )}
                </div>

                {/* Winners Display */}
                {winners.length > 0 && !isSpinning && (
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 animate-fadeIn">
                        <div className="flex items-center gap-2 mb-2">
                            <TrophyIcon className="h-5 w-5 text-yellow-400" />
                            <h3 className="text-sm font-bold text-white">Winners!</h3>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {winners.map((winner, idx) => (
                                <div key={idx} className="px-3 py-1 bg-white text-black rounded-full text-xs font-semibold">
                                    {winner}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Number Selection */}
                <div>
                    <h3 className="text-sm font-semibold text-white mb-3">Select Your Number</h3>
                    <div className="grid grid-cols-3 gap-2">
                        {numbers.map((num) => (
                            <button
                                key={num}
                                onClick={() => handleSelectNumber(num)}
                                disabled={hasSelected}
                                className={`relative p-4 rounded-xl border-2 transition-all ${selectedNumber === num
                                    ? 'border-white bg-white/10 scale-105'
                                    : hasSelected
                                        ? 'border-white/10 opacity-50 cursor-not-allowed'
                                        : 'border-white/20 hover:border-white/40 hover:bg-white/5'
                                    }`}
                            >
                                <div className={`text-3xl font-bold bg-gradient-to-br ${numberColors[num]} text-transparent bg-clip-text`}>
                                    {num}
                                </div>
                                {selectionCounts[num] > 0 && (
                                    <div className="absolute top-1 right-1 bg-white text-black rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold">
                                        {selectionCounts[num]}
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Player Selections */}
                {Object.keys(playerSelections).length > 0 && (
                    <div>
                        <h3 className="text-sm font-semibold text-white mb-2">Player Selections</h3>
                        <div className="space-y-1">
                            {Object.entries(playerSelections).map(([socketId, { userName, selectedNumber: num }]) => (
                                <div key={socketId} className="flex items-center justify-between bg-white/5 px-3 py-2 rounded-lg">
                                    <span className="text-xs text-white">{userName}</span>
                                    <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${numberColors[num]} flex items-center justify-center text-white font-bold text-sm`}>
                                        {num}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DialGame;
