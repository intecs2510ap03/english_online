import React, { useEffect, useRef } from 'react';

interface VisualizerProps {
  isActive: boolean;
  analyser: AnalyserNode | null;
  color?: string;
}

const Visualizer: React.FC<VisualizerProps> = ({ isActive, analyser, color = '#10b981' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size for high DPI
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const bufferLength = analyser ? analyser.frequencyBinCount : 0;
    const dataArray = analyser ? new Uint8Array(bufferLength) : new Uint8Array(0);

    const renderFrame = () => {
      // Clear canvas
      ctx.clearRect(0, 0, rect.width, rect.height);
      
      if (!isActive || !analyser) {
        // Draw idle state (gentle breathing line)
        ctx.beginPath();
        ctx.moveTo(0, rect.height / 2);
        ctx.lineTo(rect.width, rect.height / 2);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = 2;
        ctx.stroke();
        return;
      }

      analyser.getByteFrequencyData(dataArray);

      // Simple bar visualizer with soft edges
      const bars = 30; // Number of bars
      const barWidth = rect.width / bars;
      
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.8;

      for (let i = 0; i < bars; i++) {
        // Grab a frequency value roughly distributed
        const index = Math.floor((i / bars) * (bufferLength / 2)); 
        const value = dataArray[index] || 0;
        
        // Scale height relative to canvas
        const percent = value / 255;
        const height = Math.max(4, percent * rect.height * 0.8);
        const x = i * barWidth;
        const y = (rect.height - height) / 2;

        // Draw rounded pill
        ctx.beginPath();
        ctx.roundRect(x + 2, y, barWidth - 4, height, 4);
        ctx.fill();
      }

      animationRef.current = requestAnimationFrame(renderFrame);
    };

    renderFrame();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, analyser, color]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full"
      style={{ width: '100%', height: '100%' }}
    />
  );
};

export default Visualizer;
