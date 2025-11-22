import React from 'react';

interface KingdomLogoProps {
  className?: string;
  withText?: boolean;
}

export const KingdomLogo: React.FC<KingdomLogoProps> = ({ className = "w-12 h-12", withText = false }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg" 
        className="h-full w-auto text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]"
      >
        {/* Crown */}
        <path 
            d="M25 32 L15 10 L38 25 L50 5 L62 25 L85 10 L75 32" 
            stroke="currentColor" 
            strokeWidth="6" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            className="animate-pulse"
        />
        
        {/* Robot Head Base */}
        <path 
            d="M20 35 H80 A10 10 0 0 1 90 45 V80 A10 10 0 0 1 80 90 H20 A10 10 0 0 1 10 80 V45 A10 10 0 0 1 20 35 Z" 
            fill="currentColor" 
        />
        
        {/* Screen/Face Area */}
        <rect x="20" y="45" width="60" height="35" rx="5" fill="#0f172a" />
        
        {/* Eyes */}
        <circle cx="35" cy="60" r="5" fill="#22d3ee" className="animate-pulse" />
        <circle cx="65" cy="60" r="5" fill="#22d3ee" className="animate-pulse" />
        
        {/* Antenna / Neck detail */}
        <path d="M50 90 V95" stroke="currentColor" strokeWidth="6" />
      </svg>
      
      {withText && (
        <div className="flex flex-col">
            <span className="text-2xl font-serif font-bold text-white tracking-tight leading-none">
                Kingdom<span className="text-cyan-400">AI</span>
            </span>
        </div>
      )}
    </div>
  );
};

export default KingdomLogo;
