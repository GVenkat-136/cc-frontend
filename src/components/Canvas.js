import React, { useRef, useEffect, useState } from 'react';
import { PaintBrushIcon, TrashIcon } from '@heroicons/react/24/outline';

const Canvas = ({ socket }) => {
    const canvasRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [color, setColor] = useState('#000000');
    const [brushSize, setBrushSize] = useState(3);
    const [tool, setTool] = useState('pen'); // 'pen' or 'eraser'

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        // Set canvas size
        const resizeCanvas = () => {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
            // Fill with white background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Socket listeners
        if (socket) {
            // Receive existing canvas strokes
            socket.on('existing-canvas', (strokes) => {
                strokes.forEach(stroke => {
                    drawStroke(stroke);
                });
            });

            // Receive new strokes from other users
            socket.on('canvas-draw', (strokeData) => {
                drawStroke(strokeData);
            });

            // Clear canvas
            socket.on('canvas-clear', () => {
                clearCanvas();
            });
        }

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            if (socket) {
                socket.off('existing-canvas');
                socket.off('canvas-draw');
                socket.off('canvas-clear');
            }
        };
    }, [socket]);

    const drawStroke = (strokeData) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const { x0, y0, x1, y1, color, size, tool } = strokeData;

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
        ctx.lineWidth = size;
        ctx.lineCap = 'round';
        ctx.stroke();
    };

    const startDrawing = (e) => {
        setIsDrawing(true);
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Store starting position
        canvas.lastX = x;
        canvas.lastY = y;
    };

    const draw = (e) => {
        if (!isDrawing) return;

        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const strokeData = {
            x0: canvas.lastX,
            y0: canvas.lastY,
            x1: x,
            y1: y,
            color: color,
            size: brushSize,
            tool: tool
        };

        // Draw locally
        drawStroke(strokeData);

        // Emit to other users
        if (socket) {
            socket.emit('canvas-draw', strokeData);
        }

        // Update last position
        canvas.lastX = x;
        canvas.lastY = y;
    };

    const stopDrawing = () => {
        setIsDrawing(false);
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const handleClear = () => {
        clearCanvas();
        if (socket) {
            socket.emit('canvas-clear');
        }
    };

    const colors = ['#000000', '#ef4444', '#22c55e', '#3b82f6', '#eab308', '#d946ef', '#06b6d4'];

    return (
        <div className="h-full w-full flex flex-col bg-white">
            {/* Toolbar */}
            <div className="border-b border-gray-200 bg-white px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                    {/* Tools */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setTool('pen')}
                            className={`p-2 rounded-lg transition-all ${tool === 'pen' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            title="Pen"
                        >
                            <PaintBrushIcon className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => setTool('eraser')}
                            className={`p-2 rounded-lg transition-all ${tool === 'eraser' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            title="Eraser"
                        >
                            <span className="text-sm font-bold">E</span>
                        </button>
                    </div>

                    {/* Colors */}
                    <div className="flex items-center gap-1.5">
                        {colors.map((c) => (
                            <button
                                key={c}
                                onClick={() => setColor(c)}
                                className={`w-6 h-6 rounded-full border-2 transition-all ${color === c ? 'border-gray-900 scale-110' : 'border-gray-200'
                                    }`}
                                style={{ backgroundColor: c }}
                                title={c}
                            />
                        ))}
                    </div>

                    {/* Brush Size */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">Size:</span>
                        <input
                            type="range"
                            min="1"
                            max="20"
                            value={brushSize}
                            onChange={(e) => setBrushSize(Number(e.target.value))}
                            className="w-20 accent-indigo-600"
                        />
                        <span className="text-xs text-gray-900 w-6 font-medium">{brushSize}</span>
                    </div>

                    {/* Clear Button */}
                    <button
                        onClick={handleClear}
                        className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-all"
                        title="Clear Canvas"
                    >
                        <TrashIcon className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Canvas */}
            <div className="flex-1 relative">
                <canvas
                    ref={canvasRef}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    className="absolute inset-0 w-full h-full cursor-crosshair"
                />
            </div>
        </div>
    );
};

export default Canvas;
