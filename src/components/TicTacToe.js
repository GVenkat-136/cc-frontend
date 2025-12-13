import React, { useState, useEffect } from 'react';
import { TrophyIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

const TicTacToe = ({ socket, userName }) => {
    const [board, setBoard] = useState(Array(9).fill(null));
    const [players, setPlayers] = useState([]);
    const [currentTurn, setCurrentTurn] = useState(0);
    const [winner, setWinner] = useState(null);
    const [gameActive, setGameActive] = useState(false);
    const [mySymbol, setMySymbol] = useState(null);
    const [hasJoined, setHasJoined] = useState(false);

    useEffect(() => {
        if (!socket) return;

        // Listen for game updates
        socket.on('ttt-update', (gameState) => {
            setBoard(gameState.board);
            setPlayers(gameState.players || []);
            setCurrentTurn(gameState.currentTurn);
            setWinner(gameState.winner);
            setGameActive(gameState.gameActive);

            // Set my symbol if I'm a player
            const myPlayer = gameState.players?.find(p => p.socketId === socket.id);
            if (myPlayer) {
                setMySymbol(myPlayer.symbol);
                setHasJoined(true);
            } else {
                // Reset if I'm not in the players list (game was reset)
                setMySymbol(null);
                setHasJoined(false);
            }
        });

        return () => {
            socket.off('ttt-update');
        };
    }, [socket]);

    const handleJoin = () => {
        if (socket && !hasJoined) {
            socket.emit('ttt-join', { userName });
        }
    };

    const handleClick = (index) => {
        if (!gameActive || board[index] || winner) return;
        if (!mySymbol) return; // Not a player

        // Check if it's my turn
        const currentPlayer = players[currentTurn];
        if (!currentPlayer || currentPlayer.socketId !== socket.id) return;

        if (socket) {
            socket.emit('ttt-move', { index });
        }
    };

    const handleReset = () => {
        if (socket) {
            socket.emit('ttt-reset');
        }
        setHasJoined(false);
        setMySymbol(null);
    };

    const renderSquare = (index) => {
        const value = board[index];
        const isMyTurn = gameActive && players[currentTurn]?.socketId === socket.id;
        const canClick = isMyTurn && !value && !winner;

        return (
            <button
                onClick={() => handleClick(index)}
                className={`w-full h-full flex items-center justify-center text-5xl font-bold border-2 rounded-2xl transition-all duration-200 ${value === 'X' ? 'text-blue-500 border-blue-100 bg-blue-50' : value === 'O' ? 'text-pink-500 border-pink-100 bg-pink-50' : 'text-gray-900 border-gray-100 bg-white'
                    } ${canClick ? 'hover:bg-gray-50 cursor-pointer hover:border-indigo-200' : 'cursor-default'
                    } ${!gameActive && !value ? 'bg-gray-50' : ''
                    }`}
            >
                {value}
            </button>
        );
    };

    const currentPlayerName = players[currentTurn]?.userName || 'Waiting...';

    return (
        <div className="h-full w-full flex flex-col md:flex-row gap-8 bg-white p-6">

            {/* Left Side - Game Board */}
            <div className="flex-1 flex flex-col items-center justify-center">
                <div className="grid grid-cols-3 gap-3 w-full max-w-[400px] aspect-square">
                    {board.map((square, index) => (
                        <div key={index} className="w-full h-full">
                            {renderSquare(index)}
                        </div>
                    ))}
                </div>
            </div>

            {/* Right Side - Info & Results */}
            <div className="w-full md:w-80 flex flex-col border-l border-gray-100 pl-0 md:pl-8 pt-6 md:pt-0">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Tic-Tac-Toe</h2>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        {gameActive ? (
                            <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${players[currentTurn]?.socketId === socket.id ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></span>
                                {players[currentTurn]?.socketId === socket.id ? "Your Turn" : `${players[currentTurn]?.userName || ''}'s Turn`}
                            </div>
                        ) : (
                            <span className="text-gray-400">Game ended</span>
                        )}
                    </div>
                </div>

                {/* Player List */}
                <div className="flex-1 overflow-y-auto mb-6">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Players</h3>
                    <div className="space-y-3">
                        {players.length === 0 && <p className="text-sm text-gray-400 italic">Waiting for players...</p>}
                        {players.map((p) => (
                            <div key={p.socketId} className={`flex items-center justify-between p-3 rounded-xl border ${p.socketId === socket.id ? 'bg-indigo-50 border-indigo-100' : 'bg-white border-gray-100'}`}>
                                <div className="flex items-center gap-3">
                                    <span className={`text-lg font-bold ${p.symbol === 'X' ? 'text-blue-500' : 'text-pink-500'}`}>{p.symbol}</span>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-gray-900">{p.userName} {p.socketId === socket.id && '(You)'}</span>
                                    </div>
                                </div>
                                {currentTurn !== null && players[currentTurn]?.socketId === p.socketId && gameActive && (
                                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Winner Status */}
                {winner && (
                    <div className="mb-6 p-4 bg-yellow-50 border border-yellow-100 rounded-2xl text-center animate-fadeIn">
                        <TrophyIcon className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                        <p className="text-sm text-yellow-600 font-medium mb-1">Winner</p>
                        <p className="text-xl font-bold text-gray-900">
                            {winner === 'draw' ? 'It\'s a Draw!' : players.find(p => p.symbol === winner)?.userName || winner}
                        </p>
                    </div>
                )}


                {!gameActive && players.length >= 2 && (
                    <button
                        onClick={handleReset}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-gray-900 hover:bg-black text-white rounded-xl font-medium transition-all"
                    >
                        <ArrowPathIcon className="h-5 w-5" />
                        Play Again
                    </button>
                )}

                {players.length < 2 && (
                    <button
                        onClick={handleJoin}
                        disabled={hasJoined}
                        className={`w-full py-3 rounded-xl font-medium transition-all ${hasJoined
                                ? 'bg-gray-100 text-gray-400 cursor-default'
                                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                            }`}
                    >
                        {hasJoined ? 'Waiting for opponent...' : 'Join Game'}
                    </button>
                )}
            </div>
        </div>
    );
};

export default TicTacToe;
