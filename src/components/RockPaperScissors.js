import React, { useState, useEffect } from 'react';
import { TrophyIcon } from '@heroicons/react/24/solid';

const RockPaperScissors = ({ socket, userName }) => {
    const [myChoice, setMyChoice] = useState(null);
    const [choices, setChoices] = useState({});
    const [knownPlayers, setKnownPlayers] = useState({}); // Store player names persistently
    const [round, setRound] = useState(0);
    const [scores, setScores] = useState({});
    const [showResult, setShowResult] = useState(false);
    const [roundWinner, setRoundWinner] = useState(null);
    const [winningChoice, setWinningChoice] = useState(null);

    useEffect(() => {
        if (!socket) return;

        // Listen for choices updates
        socket.on('rps-choices-update', (updatedChoices) => {
            setChoices(updatedChoices);

            // Update known players
            const newPlayers = { ...knownPlayers };
            Object.entries(updatedChoices).forEach(([id, data]) => {
                if (data.userName) newPlayers[id] = data.userName;
            });
            setKnownPlayers(newPlayers);
        });

        // Listen for round results
        socket.on('rps-result', ({ round: roundNum, choices: finalChoices, winningChoice: wChoice, winners: w, scores: updatedScores }) => {
            setRound(roundNum);
            setWinningChoice(wChoice);
            setScores(updatedScores || {});

            if (wChoice === 'draw') {
                setRoundWinner('Draw - No winners!');
            } else {
                setRoundWinner(w.join(', '));
            }

            setShowResult(true);

            // Reset after 3 seconds
            setTimeout(() => {
                setMyChoice(null);
                setChoices({});
                setShowResult(false);
                setRoundWinner(null);
                setWinningChoice(null);
            }, 3000);
        });

        return () => {
            socket.off('rps-choices-update');
            socket.off('rps-result');
        };
    }, [socket]);

    const handleChoice = (choice) => {
        if (myChoice || showResult) return;

        setMyChoice(choice);
        if (socket) {
            socket.emit('rps-choice', {
                choice,
                userName
            });
        }
    };

    const handleCalculate = () => {
        if (Object.keys(choices).length < 2) {
            alert('Need at least 2 players to calculate!');
            return;
        }

        if (socket) {
            socket.emit('rps-calculate');
        }
    };

    const choiceEmoji = {
        rock: '✊',
        paper: '✋',
        scissors: '✌️'
    };

    const choiceColors = {
        rock: 'from-gray-500 to-gray-600',
        paper: 'from-blue-500 to-blue-600',
        scissors: 'from-red-500 to-red-600'
    };

    return (
        <div className="h-full w-full flex flex-col md:flex-row gap-8 bg-white p-6">

            {/* Left Side - Game & Selection */}
            <div className="flex-1 flex flex-col items-center justify-center">
                <div className="w-full max-w-2xl">
                    <div className="text-center mb-8">
                        <h3 className="text-lg font-semibold text-gray-900 mb-6">Choose your weapon</h3>
                        <div className="grid grid-cols-3 gap-4">
                            {['rock', 'paper', 'scissors'].map((choice) => (
                                <button
                                    key={choice}
                                    onClick={() => handleChoice(choice)}
                                    disabled={myChoice !== null || showResult}
                                    className={`relative aspect-square rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-4 group ${myChoice === choice
                                        ? 'border-indigo-500 bg-indigo-50 scale-105'
                                        : myChoice || showResult
                                            ? 'border-gray-100 opacity-40 cursor-not-allowed bg-gray-50'
                                            : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50 bg-white'
                                        }`}
                                >
                                    <div className="text-5xl md:text-6xl transform group-hover:scale-110 transition-transform duration-200">{choiceEmoji[choice]}</div>
                                    <div className={`text-sm font-bold uppercase tracking-wider ${choice === 'rock' ? 'text-gray-600' : choice === 'paper' ? 'text-blue-500' : 'text-red-500'
                                        }`}>
                                        {choice}
                                    </div>
                                    {myChoice === choice && (
                                        <div className="absolute top-2 right-2 w-3 h-3 bg-indigo-500 rounded-full animate-bounce"></div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {!showResult && Object.keys(choices).length >= 2 && (
                        <div className="max-w-xs mx-auto">
                            <button
                                onClick={handleCalculate}
                                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                            >
                                <TrophyIcon className="h-5 w-5" />
                                Reveal Winner
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Side - Results & Scores */}
            <div className="w-full md:w-80 flex flex-col border-l border-gray-100 pl-0 md:pl-8 pt-6 md:pt-0">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">Rock Paper Scissors</h2>
                    <p className="text-sm text-gray-500">Round #{round}</p>
                </div>

                {/* Player Status */}
                <div className="flex-1 overflow-y-auto mb-6">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Live Status</h3>
                    <div className="space-y-2">
                        {Object.keys(choices).length === 0 && (
                            <p className="text-sm text-gray-400 italic">Waiting for moves...</p>
                        )}
                        {Object.entries(choices).map(([socketId, { userName: playerName, choice }]) => (
                            <div key={socketId} className={`flex items-center justify-between p-3 rounded-xl border ${socketId === socket.id ? 'bg-indigo-50 border-indigo-100' : 'bg-white border-gray-100'}`}>
                                <span className="text-sm font-medium text-gray-900">
                                    {playerName} {socketId === socket.id && '(You)'}
                                </span>
                                {showResult ? (
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl">{choiceEmoji[choice]}</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-gray-400">Ready</span>
                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Round Result */}
                {showResult && roundWinner && (
                    <div className="mb-6 animate-fadeIn">
                        {winningChoice && winningChoice !== 'draw' ? (
                            <div className="p-4 bg-green-50 border border-green-100 rounded-2xl text-center mb-3">
                                <p className="text-xs text-green-600 font-medium mb-2">Winning Move</p>
                                <div className="text-4xl mb-2">{choiceEmoji[winningChoice]}</div>
                                <p className="text-lg font-bold text-gray-900 capitalize">{winningChoice}</p>
                            </div>
                        ) : (
                            <div className="p-4 bg-gray-100 rounded-2xl text-center mb-3">
                                <p className="text-gray-900 font-bold">Draw!</p>
                            </div>
                        )}

                        <div className="text-center">
                            <span className="text-sm text-gray-500">Winner: </span>
                            <span className="text-sm font-bold text-gray-900">{roundWinner}</span>
                        </div>
                    </div>
                )}

                {/* Scoreboard */}
                {Object.keys(scores).length > 0 && (
                    <div className="pt-6 border-t border-gray-100">
                        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Leaderboard</h3>
                        <div className="space-y-2">
                            {Object.entries(scores)
                                .sort(([, a], [, b]) => b - a)
                                .map(([socketId, score]) => (
                                    <div key={socketId} className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 truncate max-w-[150px]">
                                            {knownPlayers[socketId] || 'Player'}
                                        </span>
                                        <span className="text-sm font-bold text-gray-900 bg-gray-100 px-2 py-1 rounded-md min-w-[30px] text-center">
                                            {score}
                                        </span>
                                    </div>
                                ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RockPaperScissors;
