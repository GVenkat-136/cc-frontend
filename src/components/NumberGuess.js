import React, { useState, useEffect } from 'react';
import { TrophyIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

const NumberGuess = ({ socket, userName }) => {
    const [myGuess, setMyGuess] = useState('');
    const [guesses, setGuesses] = useState({});
    const [secretNumber, setSecretNumber] = useState(null);
    const [round, setRound] = useState(0);
    const [winners, setWinners] = useState([]);
    const [showResult, setShowResult] = useState(false);
    const [hasGuessed, setHasGuessed] = useState(false);
    const [range] = useState({ min: 1, max: 100 });

    useEffect(() => {
        if (!socket) return;

        // Listen for guesses updates
        socket.on('ng-guesses-update', (updatedGuesses) => {
            setGuesses(updatedGuesses);
        });

        // Listen for round results
        socket.on('ng-result', ({ round: roundNum, secretNumber: num, winners: w }) => {
            setRound(roundNum);
            setSecretNumber(num);
            setWinners(w);
            setShowResult(true);

            // Reset after 5 seconds
            setTimeout(() => {
                setMyGuess('');
                setGuesses({});
                setShowResult(false);
                setHasGuessed(false);
                setSecretNumber(null);
                setWinners([]);
            }, 5000);
        });

        return () => {
            socket.off('ng-guesses-update');
            socket.off('ng-result');
        };
    }, [socket]);

    const handleSubmitGuess = () => {
        const guess = parseInt(myGuess);
        if (isNaN(guess) || guess < range.min || guess > range.max || hasGuessed) return;

        setHasGuessed(true);
        if (socket) {
            socket.emit('ng-guess', {
                guess,
                userName
            });
        }
    };

    const handleReveal = () => {
        if (Object.keys(guesses).length < 1) {
            alert('Need at least 1 player to reveal!');
            return;
        }

        if (socket) {
            socket.emit('ng-reveal');
        }
    };

    const getCloseness = (guess, secret) => {
        const diff = Math.abs(guess - secret);
        if (diff === 0) return 'exact';
        if (diff <= 5) return 'very-close';
        if (diff <= 10) return 'close';
        if (diff <= 20) return 'warm';
        return 'cold';
    };

    return (
        <div className="h-full w-full flex flex-col bg-black p-4">
            {/* Header */}
            <div className="mb-4">
                <h2 className="text-xl font-bold text-white mb-1">Number Guessing Game</h2>
                <p className="text-sm text-gray-400">Round #{round} • Guess between {range.min}-{range.max}</p>
            </div>

            {/* Input */}
            {!showResult && (
                <div className="mb-6">
                    <h3 className="text-sm font-semibold text-white mb-3">Your Guess</h3>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            value={myGuess}
                            onChange={(e) => setMyGuess(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSubmitGuess()}
                            min={range.min}
                            max={range.max}
                            disabled={hasGuessed}
                            placeholder={`${range.min}-${range.max}`}
                            className="flex-1 px-4 py-3 bg-white/5 border-2 border-white/20 focus:border-white rounded-xl outline-none text-white placeholder-gray-500 disabled:opacity-50"
                        />
                        <button
                            onClick={handleSubmitGuess}
                            disabled={hasGuessed || !myGuess}
                            className="px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Submit
                        </button>
                    </div>
                </div>
            )}

            {/* Player Guesses */}
            {Object.keys(guesses).length > 0 && (
                <div className="mb-4">
                    <h3 className="text-sm font-semibold text-white mb-2">Player Guesses</h3>
                    <div className="space-y-2">
                        {Object.entries(guesses).map(([socketId, { userName: playerName, guess }]) => (
                            <div key={socketId} className="flex items-center justify-between bg-white/5 px-3 py-2 rounded-lg">
                                <span className="text-sm text-white">{playerName}</span>
                                {showResult ? (
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg font-bold text-white">{guess}</span>
                                        <span className={`text-xs px-2 py-1 rounded-full ${getCloseness(guess, secretNumber) === 'exact' ? 'bg-green-500 text-white' :
                                            getCloseness(guess, secretNumber) === 'very-close' ? 'bg-yellow-500 text-black' :
                                                getCloseness(guess, secretNumber) === 'close' ? 'bg-orange-500 text-white' :
                                                    getCloseness(guess, secretNumber) === 'warm' ? 'bg-blue-500 text-white' :
                                                        'bg-gray-500 text-white'
                                            }`}>
                                            {getCloseness(guess, secretNumber) === 'exact' ? '🎯 Exact!' :
                                                getCloseness(guess, secretNumber) === 'very-close' ? 'Very Close' :
                                                    getCloseness(guess, secretNumber) === 'close' ? 'Close' :
                                                        getCloseness(guess, secretNumber) === 'warm' ? 'Warm' : 'Cold'}
                                        </span>
                                    </div>
                                ) : (
                                    <span className="text-sm text-gray-400">✓ Submitted</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Reveal Button */}
            {!showResult && Object.keys(guesses).length >= 1 && (
                <button
                    onClick={handleReveal}
                    className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all"
                >
                    Reveal Answer
                </button>
            )}

            {/* Result Display */}
            {showResult && secretNumber !== null && (
                <div className="mt-4 space-y-3">
                    <div className="bg-white/10 border border-white/20 rounded-xl p-4 text-center">
                        <p className="text-sm text-gray-400 mb-1">Secret Number</p>
                        <p className="text-4xl font-bold text-white">{secretNumber}</p>
                    </div>

                    {winners.length > 0 ? (
                        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center animate-fadeIn">
                            <div className="flex items-center justify-center gap-2 mb-2">
                                <TrophyIcon className="h-6 w-6 text-yellow-400" />
                                <span className="text-lg font-bold text-white">Winners!</span>
                            </div>
                            <div className="flex flex-wrap gap-2 justify-center">
                                {winners.map((winner, idx) => (
                                    <div key={idx} className="px-3 py-1 bg-white text-black rounded-full text-sm font-semibold">
                                        {winner}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                            <span className="text-lg font-bold text-gray-400">No winners - All guesses too far!</span>
                        </div>
                    )}

                    <p className="text-xs text-gray-400 text-center">New round starting...</p>
                </div>
            )}

            {/* Instructions */}
            <div className="mt-auto pt-4 text-xs text-gray-500 text-center">
                <p>Guess the secret number • Must be within 10 to win!</p>
                <p className="mt-1">Closest guess wins • Exact guess = instant win</p>
            </div>
        </div>
    );
};

export default NumberGuess;
