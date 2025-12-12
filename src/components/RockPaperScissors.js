import React, { useState, useEffect } from 'react';
import { TrophyIcon, HandRaisedIcon } from '@heroicons/react/24/solid';

const RockPaperScissors = ({ socket, userName }) => {
    const [myChoice, setMyChoice] = useState(null);
    const [choices, setChoices] = useState({});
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
        <div className="h-full w-full flex flex-col bg-black p-4">
            {/* Header */}
            <div className="mb-4">
                <h2 className="text-xl font-bold text-white mb-1">Rock Paper Scissors</h2>
                <p className="text-sm text-gray-400">Round #{round}</p>
            </div>

            {/* Choice Selection */}
            <div className="mb-6">
                <h3 className="text-sm font-semibold text-white mb-3">Make Your Choice</h3>
                <div className="grid grid-cols-3 gap-3">
                    {['rock', 'paper', 'scissors'].map((choice) => (
                        <button
                            key={choice}
                            onClick={() => handleChoice(choice)}
                            disabled={myChoice !== null || showResult}
                            className={`relative p-6 rounded-xl border-2 transition-all ${myChoice === choice
                                ? 'border-white bg-white/10 scale-105'
                                : myChoice || showResult
                                    ? 'border-white/10 opacity-30 cursor-not-allowed'
                                    : 'border-white/20 hover:border-white/40 hover:bg-white/5'
                                }`}
                        >
                            <div className="text-4xl mb-2">{choiceEmoji[choice]}</div>
                            <div className={`text-sm font-semibold capitalize bg-gradient-to-br ${choiceColors[choice]} text-transparent bg-clip-text`}>
                                {choice}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Player Choices */}
            {Object.keys(choices).length > 0 && (
                <div className="mb-4">
                    <h3 className="text-sm font-semibold text-white mb-2">Player Choices</h3>
                    <div className="space-y-2">
                        {Object.entries(choices).map(([socketId, { userName: playerName, choice }]) => (
                            <div key={socketId} className="flex items-center justify-between bg-white/5 px-3 py-2 rounded-lg">
                                <span className="text-sm text-white">{playerName}</span>
                                {showResult ? (
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl">{choiceEmoji[choice]}</span>
                                        <span className="text-xs text-gray-400 capitalize">{choice}</span>
                                    </div>
                                ) : (
                                    <span className="text-sm text-gray-400">Waiting...</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Calculate Button */}
            {!showResult && Object.keys(choices).length >= 2 && (
                <button
                    onClick={handleCalculate}
                    className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all"
                >
                    Calculate Winner
                </button>
            )}

            {/* Result Display */}
            {showResult && roundWinner && (
                <div className="mt-4 space-y-3">
                    {winningChoice && winningChoice !== 'draw' && (
                        <div className="bg-white/10 border-2 border-white/20 rounded-xl p-4 text-center">
                            <p className="text-xs text-gray-400 mb-2">Winning Choice</p>
                            <div className="text-6xl mb-2">{choiceEmoji[winningChoice]}</div>
                            <p className={`text-lg font-bold capitalize bg-gradient-to-br ${choiceColors[winningChoice]} text-transparent bg-clip-text`}>
                                {winningChoice}
                            </p>
                        </div>
                    )}
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center animate-fadeIn">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <TrophyIcon className="h-6 w-6 text-yellow-400" />
                            <span className="text-lg font-bold text-white">{roundWinner}</span>
                        </div>
                        <p className="text-xs text-gray-400">New round starting...</p>
                    </div>
                </div>
            )}

            {/* Scores */}
            {Object.keys(scores).length > 0 && (
                <div className="mt-auto pt-4 border-t border-white/10">
                    <h3 className="text-sm font-semibold text-white mb-2">Scores</h3>
                    <div className="grid grid-cols-2 gap-2">
                        {Object.entries(scores).map(([socketId, score]) => {
                            const player = choices[socketId] || {};
                            return (
                                <div key={socketId} className="bg-white/5 px-3 py-2 rounded-lg text-center">
                                    <div className="text-xs text-gray-400">{player.userName || 'Player'}</div>
                                    <div className="text-xl font-bold text-white">{score}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Instructions */}
            <div className="mt-4 text-xs text-gray-500 text-center">
                <p>2-4 players • Rock beats Scissors • Scissors beats Paper • Paper beats Rock</p>
                <p className="mt-1">Multiple winners possible • All same = Draw • All 3 choices = Draw</p>
            </div>
        </div>
    );
};

export default RockPaperScissors;
