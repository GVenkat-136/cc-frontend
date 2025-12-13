import React, { useState, useEffect } from 'react';
import { TrophyIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

const NumberGuess = ({ socket, userName }) => {
    const [myGuess, setMyGuess] = useState('');
    const [guesses, setGuesses] = useState({});
    const [knownPlayers, setKnownPlayers] = useState({});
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

            // Update known players
            const newPlayers = { ...knownPlayers };
            Object.entries(updatedGuesses).forEach(([id, data]) => {
                if (data.userName) newPlayers[id] = data.userName;
            });
            setKnownPlayers(newPlayers);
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
        <div className="h-full w-full flex flex-col md:flex-row gap-8 bg-white p-6">

            {/* Left Side - Game Input */}
            <div className="flex-1 flex flex-col items-center justify-center">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <div className="text-6xl font-black text-gray-200 mb-6">?</div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Enter your guess</h3>
                        <p className="text-gray-500 mb-6">Pick a number between {range.min} and {range.max}</p>

                        {!showResult && (
                            <div className="flex gap-3">
                                <input
                                    type="number"
                                    value={myGuess}
                                    onChange={(e) => setMyGuess(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSubmitGuess()}
                                    min={range.min}
                                    max={range.max}
                                    disabled={hasGuessed}
                                    placeholder="#"
                                    className="flex-1 px-6 py-4 bg-gray-50 border-2 border-gray-200 focus:border-indigo-500 rounded-2xl outline-none text-2xl font-bold text-center text-gray-900 placeholder-gray-300 disabled:opacity-50 transition-all"
                                />
                                <button
                                    onClick={handleSubmitGuess}
                                    disabled={hasGuessed || !myGuess}
                                    className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Submit
                                </button>
                            </div>
                        )}

                        {hasGuessed && !showResult && (
                            <div className="mt-6 p-4 bg-green-50 text-green-700 rounded-xl font-medium animate-fadeIn">
                                Guess submitted! Waiting for others...
                            </div>
                        )}
                    </div>

                    {!showResult && Object.keys(guesses).length >= 1 && (
                        <div className="mt-8">
                            <button
                                onClick={handleReveal}
                                className="w-full py-3 bg-white border-2 border-gray-200 hover:bg-gray-50 text-gray-900 font-bold rounded-xl transition-all"
                            >
                                Reveal Answer
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Side - Results & Live Feed */}
            <div className="w-full md:w-80 flex flex-col border-l border-gray-100 pl-0 md:pl-8 pt-6 md:pt-0">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">Number Guess</h2>
                    <p className="text-sm text-gray-500">Round #{round}</p>
                </div>

                {/* Secret Number Reveal */}
                {showResult && secretNumber !== null && (
                    <div className="mb-6 p-6 bg-indigo-600 rounded-2xl text-center text-white animate-fadeIn">
                        <p className="text-indigo-200 text-xs uppercase font-bold tracking-wider mb-2">Secret Number</p>
                        <p className="text-5xl font-black">{secretNumber}</p>
                    </div>
                )}

                {/* Player List */}
                <div className="flex-1 overflow-y-auto mb-6">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Guesses</h3>
                    <div className="space-y-2">
                        {Object.keys(guesses).length === 0 && (
                            <p className="text-sm text-gray-400 italic">Waiting for guesses...</p>
                        )}
                        {Object.entries(guesses).map(([socketId, { userName: playerName, guess }]) => (
                            <div key={socketId} className={`flex items-center justify-between p-3 rounded-xl border ${socketId === socket.id ? 'bg-indigo-50 border-indigo-100' : 'bg-white border-gray-100'}`}>
                                <span className="text-sm font-medium text-gray-900">
                                    {playerName} {socketId === socket.id && '(You)'}
                                </span>
                                {showResult ? (
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg font-bold text-gray-900">{guess}</span>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${getCloseness(guess, secretNumber) === 'exact' ? 'bg-green-100 text-green-700' :
                                                getCloseness(guess, secretNumber) === 'very-close' ? 'bg-yellow-100 text-yellow-700' :
                                                    getCloseness(guess, secretNumber) === 'close' ? 'bg-orange-100 text-orange-700' :
                                                        'bg-gray-100 text-gray-500'
                                            }`}>
                                            {getCloseness(guess, secretNumber) === 'exact' ? '🎯' :
                                                getCloseness(guess, secretNumber) === 'very-close' ? 'Close' :
                                                    getCloseness(guess, secretNumber) === 'close' ? 'Near' : 'Far'}
                                        </span>
                                    </div>
                                ) : (
                                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-md">Hidden</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Winners List */}
                {showResult && (
                    <div className="pt-6 border-t border-gray-100">
                        {winners.length > 0 ? (
                            <div>
                                <h3 className="text-xs font-semibold text-green-600 uppercase tracking-wider mb-3 flex items-center gap-1">
                                    <TrophyIcon className="w-4 h-4" /> Winners
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {winners.map((winner, idx) => (
                                        <span key={idx} className="px-3 py-1 bg-green-50 text-green-700 border border-green-100 rounded-lg text-sm font-semibold">
                                            {winner}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500 text-center">No winners this round!</p>
                        )}
                    </div>
                )}


            </div>
        </div>
    );
};

export default NumberGuess;
