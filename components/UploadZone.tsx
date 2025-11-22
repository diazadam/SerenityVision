import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, AlertCircle, Camera } from 'lucide-react';

interface UploadZoneProps {
  onImageSelected: (base64: string) => void;
}

const UploadZone: React.FC<UploadZoneProps> = ({ onImageSelected }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (JPG, PNG)');
      return;
    }
    
    // Increased limit to 20MB
    if (file.size > 20 * 1024 * 1024) {
      setError('Image size should be less than 20MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      onImageSelected(result);
    };
    reader.readAsDataURL(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto p-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      <div 
        className={`
          relative group cursor-pointer rounded-lg transition-all duration-500 ease-out
          ${isDragging 
            ? 'bg-water-900/20 border-water-400 shadow-[0_0_50px_rgba(14,165,233,0.2)]' 
            : 'bg-slate-900/40 border-white/10 hover:bg-slate-800/40 hover:border-water-500/50'}
        `}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        {/* Decorative Corner Accents (Viewfinder look) */}
        <div className={`absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 transition-colors duration-300 ${isDragging ? 'border-water-400' : 'border-white/20 group-hover:border-water-400/50'}`}></div>
        <div className={`absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 transition-colors duration-300 ${isDragging ? 'border-water-400' : 'border-white/20 group-hover:border-water-400/50'}`}></div>
        <div className={`absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 transition-colors duration-300 ${isDragging ? 'border-water-400' : 'border-white/20 group-hover:border-water-400/50'}`}></div>
        <div className={`absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 transition-colors duration-300 ${isDragging ? 'border-water-400' : 'border-white/20 group-hover:border-water-400/50'}`}></div>

        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        
        <div className="py-20 px-10 flex flex-col items-center text-center relative z-10">
            {/* Icon with glow effect */}
            <div className="relative mb-8">
                <div className={`absolute inset-0 bg-water-500 blur-2xl opacity-20 transition-opacity duration-500 ${isDragging ? 'opacity-50' : ''}`}></div>
                <div className={`relative p-6 rounded-full border transition-all duration-300 ${isDragging ? 'bg-slate-900 border-water-400' : 'bg-slate-900/50 border-white/10 group-hover:border-white/30'}`}>
                    <Camera className={`w-10 h-10 ${isDragging ? 'text-water-400' : 'text-slate-300'}`} />
                </div>
            </div>

            <h3 className="text-3xl font-serif font-medium text-white mb-3 tracking-wide">
                Upload Project Site
            </h3>
            <p className="text-slate-400 max-w-sm font-light text-sm leading-relaxed">
                Drag & drop your high-res photo here.<br/>We accept JPG/PNG up to 20MB.
            </p>

            <div className={`mt-8 px-6 py-2 rounded-full text-xs font-medium tracking-widest uppercase transition-all duration-300 border ${isDragging ? 'bg-water-500 text-white border-water-500' : 'bg-transparent text-slate-400 border-slate-700 group-hover:border-slate-500 group-hover:text-slate-200'}`}>
                Select File
            </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-900/20 border border-red-500/20 rounded-lg flex items-center text-red-400 text-sm backdrop-blur-sm animate-in slide-in-from-top-2">
          <AlertCircle className="w-4 h-4 mr-2" />
          {error}
        </div>
      )}
    </div>
  );
};

export default UploadZone;