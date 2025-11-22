
import React, { useState, useRef, useEffect } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface ComparisonSliderProps {
  beforeImage: string;
  afterImage: string;
}

const ComparisonSlider: React.FC<ComparisonSliderProps> = ({ beforeImage, afterImage }) => {
  const [isResizing, setIsResizing] = useState(false);
  const [position, setPosition] = useState(50); // Percentage
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = () => setIsResizing(true);
  const handleMouseUp = () => setIsResizing(false);

  const handleMouseMove = (e: React.MouseEvent | MouseEvent) => {
    if (!isResizing || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(Math.max(x, 0), 100));
  };

  const handleTouchMove = (e: React.TouchEvent | TouchEvent) => {
      if (!isResizing || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
      setPosition(Math.min(Math.max(x, 0), 100));
  }

  useEffect(() => {
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove as any);
    window.addEventListener('touchend', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove as any);

    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove as any);
      window.removeEventListener('touchend', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove as any);
    };
  }, [isResizing]);

  return (
    <div 
        ref={containerRef}
        className="relative w-full h-full overflow-hidden bg-black select-none cursor-col-resize group"
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
    >
      {/* After Image (Bottom Layer - but visually we reveal top over bottom, 
          typically standard is Left=Before, Right=After. 
          Let's do: Background = After, Top Layer = Before (clipped). 
          So sliding right reveals more Before? No.
          
          Let's do:
          Background = After (Design)
          Foreground = Before (Original) clipped from left.
      */}
      
      <img 
        src={afterImage} 
        alt="After" 
        className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none" 
      />

      <div 
        className="absolute inset-0 overflow-hidden pointer-events-none select-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img 
            src={beforeImage} 
            alt="Before" 
            className="absolute inset-0 w-full h-full object-contain" 
        />
        <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-bold border border-white/10">
            Original Site
        </div>
      </div>
      
      {/* Labels */}
      <div className="absolute top-4 right-4 bg-water-600/80 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-bold border border-white/10 pointer-events-none">
         SerenityVision Design
      </div>

      {/* Slider Handle */}
      <div 
        className="absolute top-0 bottom-0 w-1 bg-white cursor-col-resize z-20 shadow-[0_0_10px_rgba(0,0,0,0.5)]"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-xl flex items-center justify-center text-slate-900 transform hover:scale-110 transition-transform">
            <MoveHorizontal className="w-6 h-6" />
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 text-sm bg-black/20 px-4 py-1 rounded-full backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Drag to compare
      </div>

    </div>
  );
};

export default ComparisonSlider;