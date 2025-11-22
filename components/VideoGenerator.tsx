
import React, { useState } from 'react';
import { Video, Play, Loader2, Box, AlertCircle } from 'lucide-react';
import { generateDroneFlyover } from '../services/gemini';

interface VideoGeneratorProps {
  image: string;
  videoUrl: string | null;
  onVideoGenerated: (url: string) => void;
}

const VideoGenerator: React.FC<VideoGeneratorProps> = ({ image, videoUrl, onVideoGenerated }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const url = await generateDroneFlyover(image);
      onVideoGenerated(url);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to generate video. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (videoUrl) {
    return (
      <div className="w-full bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl mt-6">
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-white font-bold flex items-center">
                <Box className="w-4 h-4 mr-2 text-purple-400" />
                3D Drone Flythrough
            </h3>
            <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded border border-purple-500/30">
                AI GENERATED
            </span>
        </div>
        <div className="relative aspect-video bg-black">
            <video 
                src={videoUrl} 
                controls 
                autoPlay 
                loop 
                className="w-full h-full object-contain"
            />
        </div>
        <div className="p-3 bg-slate-900 text-xs text-slate-500 text-center">
            Download video to share with contractors or design partners.
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6">
        {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center">
                <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                {error}
            </div>
        )}

        <button
            onClick={handleGenerate}
            disabled={isLoading}
            className={`w-full group relative overflow-hidden rounded-xl p-[1px] transition-all
                ${isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-[0.98]'}
            `}
        >
            <span className="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2E8F0_0%,#500724_50%,#E2E8F0_100%)]" />
            <div className="relative w-full bg-slate-900 rounded-xl px-4 py-4 flex items-center justify-center border border-slate-800 group-hover:bg-slate-800 transition-colors">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center">
                        <div className="flex items-center text-purple-400 font-bold animate-pulse">
                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                            Rendering 3D Model
                        </div>
                        <span className="text-xs text-slate-500 mt-1">This takes about 1-2 minutes...</span>
                    </div>
                ) : (
                    <div className="flex flex-col items-center">
                        <div className="flex items-center text-white font-bold text-lg">
                            <Box className="w-6 h-6 mr-2 text-purple-400" />
                            Approve & Generate 3D Tour
                        </div>
                        <span className="text-xs text-slate-400 mt-1">
                            Create a cinematic drone flyover video of this design
                        </span>
                    </div>
                )}
            </div>
        </button>
        
        {!isLoading && (
            <p className="text-center text-[10px] text-slate-600 mt-2">
                *Requires selecting a valid API Key for Video Generation.
            </p>
        )}
    </div>
  );
};

export default VideoGenerator;
