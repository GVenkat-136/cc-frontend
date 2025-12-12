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
                className={`w-full h-full flex items-center justify-center text-4xl font-bold border-2 border-white/20 transition-all ${value === 'X' ? 'text-blue-400' : value === 'O' ? 'text-pink-400' : 'text-white'
                    } ${canClick ? 'hover:bg-white/10 cursor-pointer' : 'cursor-not-allowed'
                    } ${!gameActive ? 'opacity-50' : ''
                    }`}
            >
                {value}
            </button>
        );
    };

    const currentPlayerName = players[currentTurn]?.userName || 'Waiting...';
    const currentSymbol = players[currentTurn]?.symbol || '';
    const isMyTurn = players[currentTurn]?.socketId === socket.id;

    return (
        <div className="h-full w-full flex flex-col bg-black p-4">
            {/* Header */}
            <div className="mb-4">
                <h2 className="text-xl font-bold text-white mb-2">Tic-Tac-Toe</h2>

                {/* Player Info */}
                <div className="mb-2 text-sm">
                    {players.length === 0 && <p className="text-gray-400">Waiting for players...</p>}
                    {players.length === 1 && <p className="text-gray-400">Waiting for player 2...</p>}
                    {players.length === 2 && (
                        <div className="space-y-1">
                            <p className="text-white">
                                <span className="text-blue-400">X</span>: {players[0].userName}
                                {mySymbol === 'X' && <span className="text-gray-400"> (You)</span>}
                            </p>
                            <p className="text-white">
                                <span className="text-pink-400">O</span>: {players[1].userName}
                                {mySymbol === 'O' && <span className="text-gray-400"> (You)</span>}
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-400">
                        {gameActive && players.length === 2 ? (
                            <span>
                                Turn: <span className={currentSymbol === 'X' ? 'text-blue-400' : 'text-pink-400'}>
                                    {currentSymbol}
                                </span> ({currentPlayerName})
                                {isMyTurn && <span className="text-white ml-1">← Your turn!</span>}
                            </span>
                        ) : !hasJoined && players.length < 2 ? (
                            <button
                                onClick={handleJoin}
                                className="px-3 py-1.5 bg-white text-black font-semibold rounded-lg text-sm hover:bg-gray-200 transition-all"
                            >
                                Join Game
                            </button>
                        ) : (
                            <span>Waiting for players...</span>
                        )}
                    </div>
                    <button
                        onClick={handleReset}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm transition-all"
                    >
                        <ArrowPathIcon className="h-4 w-4" />
                        New Game
                    </button>
                </div>
            </div>

            {/* Game Board */}
            <div className="flex-1 flex items-center justify-center">
                <div className="w-full max-w-sm">
                    <div className="grid grid-cols-3 gap-2 aspect-square">
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => (
                            <div key={index} className="aspect-square">
                                {renderSquare(index)}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Winner/Draw Display */}
            {winner && (
                <div className="mt-4 bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                    {winner === 'draw' ? (
                        <span className="text-lg font-bold text-white">It's a Draw!</span>
                    ) : (
                        <div className="flex items-center justify-center gap-2">
                            <TrophyIcon className="h-6 w-6 text-yellow-400" />
                            <span className="text-lg font-bold text-white">
                                Player <span className={winner === 'X' ? 'text-blue-400' : 'text-pink-400'}>{winner}</span> Wins!
                            </span>
                        </div>
                    )}
                </div>
            )}

            {/* Instructions */}
            <div className="mt-4 text-xs text-gray-500 text-center">
                <p>2-player game • First to get 3 in a row wins</p>
            </div>
        </div>
    );
};

export default TicTacToe;
