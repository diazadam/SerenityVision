
import React, { useEffect, useState } from 'react';
import { SlopeAnalysis } from '../types';
import { Triangle, CheckCircle, AlertTriangle, Mountain, Activity, Grid, ArrowRight, MapPin } from 'lucide-react';

interface AnalysisOverlayProps {
  analysis: SlopeAnalysis | null;
  imageSrc: string;
  isLoading: boolean;
  onComplete: () => void;
}

const AnalysisOverlay: React.FC<AnalysisOverlayProps> = ({ analysis, imageSrc, isLoading, onComplete }) => {
  const [scanLine, setScanLine] = useState(true);

  useEffect(() => {
    // Stop scanning effect when analysis arrives
    if (analysis && !isLoading) {
      const timer = setTimeout(() => {
        setScanLine(false);
        onComplete();
      }, 3500); // Slightly longer to read the data
      return () => clearTimeout(timer);
    }
  }, [analysis, isLoading, onComplete]);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-slate-950 group border border-slate-800">
      {/* Background Image with Filter */}
      <img 
        src={imageSrc} 
        alt="Terrain Analysis" 
        className={`w-full h-full object-cover transition-all duration-1000 ${isLoading ? 'opacity-40 saturate-0 scale-105' : 'opacity-30 grayscale'}`} 
      />

      {/* Scanning Effect */}
      {scanLine && (
        <div className="absolute inset-0 pointer-events-none z-10">
          {/* Moving Scan Line */}
          <div className="absolute left-0 right-0 h-[2px] bg-water-400 shadow-[0_0_20px_rgba(56,189,248,1)] animate-scan" />
          
          {/* Grid Overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(56,189,248,0.1)_1px,transparent_1px),linear-gradient(rgba(56,189,248,0.1)_1px,transparent_1px)] bg-[size:40px_40px] opacity-50"></div>
          
          {/* Random Data Points Animation (Purely visual) */}
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white rounded-full animate-ping"></div>
          <div className="absolute bottom-1/3 right-1/4 w-2 h-2 bg-white rounded-full animate-ping delay-700"></div>
        </div>
      )}

      {/* HUD Data overlays (Corners) */}
      <div className="absolute top-6 left-6 z-20 flex items-center text-water-400 font-mono text-xs">
          <Activity className="w-4 h-4 mr-2 animate-pulse" />
          <span>TERRAIN_SCAN.SYS</span>
      </div>
      
      <div className="absolute top-6 right-6 z-20 text-water-400 font-mono text-xs text-right">
          <div>ELEVATION: AUTO</div>
          <div>GRID: ON</div>
      </div>

      {/* Loading Center State */}
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
           <div className="glass-panel px-10 py-8 rounded-xl flex flex-col items-center animate-in zoom-in duration-300">
              <div className="relative mb-6">
                  <div className="absolute inset-0 bg-water-500 blur-xl opacity-20 animate-pulse"></div>
                  <Mountain className="w-12 h-12 text-water-400 relative z-10" />
              </div>
              <h3 className="text-2xl font-serif text-white mb-2">Analyzing Topography</h3>
              <div className="h-1 w-32 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-water-400 animate-progress w-full origin-left scale-x-0 animate-[grow_2s_ease-in-out_infinite]"></div>
              </div>
              <div className="mt-4 font-mono text-xs text-water-300">
                 DETECTING SLOPE VECTORS...
              </div>
           </div>
        </div>
      )}

      {/* Result State - CAD Report Style */}
      {!isLoading && analysis && (
        <div className="absolute inset-0 flex items-center justify-center z-30 p-8">
           <div className="bg-slate-900/90 backdrop-blur-xl p-0 rounded-xl border border-white/10 shadow-2xl max-w-lg w-full overflow-hidden transform transition-all duration-500 animate-in fade-in slide-in-from-bottom-4">
              
              <div className="bg-white/5 px-8 py-6 border-b border-white/5 flex items-center justify-between">
                 <h3 className="text-xl font-serif text-white">Site Engineering Report</h3>
                 <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                    analysis.gradeDifficulty === 'High' ? 'bg-red-500/10 border-red-500/50 text-red-400' :
                    analysis.gradeDifficulty === 'Medium' ? 'bg-gold-500/10 border-gold-500/50 text-gold-400' :
                    'bg-emerald-500/10 border-emerald-500/50 text-emerald-400'
                 }`}>
                    {analysis.gradeDifficulty === 'High' && <AlertTriangle className="w-3 h-3 mr-1" />}
                    {analysis.gradeDifficulty === 'Low' && <CheckCircle className="w-3 h-3 mr-1" />}
                    Grade: {analysis.gradeDifficulty}
                 </div>
              </div>

              <div className="p-8 space-y-6">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-white/5 p-3 rounded border border-white/5">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Slope Direction</span>
                          <div className="flex items-start text-xs text-white">
                              <ArrowRight className="w-3 h-3 mr-1 mt-0.5 text-water-400" />
                              {analysis.slopeDirection || "None Detected"}
                          </div>
                      </div>
                      <div className="bg-white/5 p-3 rounded border border-white/5">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Structural Need</span>
                          <div className="flex items-start text-xs text-white">
                              <MapPin className="w-3 h-3 mr-1 mt-0.5 text-gold-400" />
                              {analysis.wallLocation || "None Required"}
                          </div>
                      </div>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2 block">Observation</span>
                    <p className="text-slate-300 text-sm leading-relaxed font-light">
                        {analysis.description}
                    </p>
                  </div>
                  
                  <div>
                    <span className="text-[10px] text-gold-500 font-bold uppercase tracking-widest mb-2 block">Engineering Recommendation</span>
                    <p className="text-white text-sm leading-relaxed font-medium border-l-2 border-gold-500 pl-4">
                        {analysis.recommendation}
                    </p>
                  </div>

                  <div className="pt-4">
                    <button 
                        onClick={onComplete}
                        className="w-full bg-white text-slate-950 py-4 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-slate-200 transition-colors shadow-lg"
                    >
                        Proceed to Design Studio
                    </button>
                  </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisOverlay;
