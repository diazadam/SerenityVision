
import React from 'react';
import { PoolShape, LandscapeStyle, WaterFeature, HardscapeFeature, DesignOptions, TimeOfDay, PoolFinish, DeckMaterial, DeckColor, LightingColor } from '../types';
import { Check, Waves, Trees, Hammer, Droplets, Sparkles, Sun, Moon, Sunset, Zap, Palette, Layers } from 'lucide-react';
import KingdomBrandEmbed from './KingdomBrandEmbed';

interface ControlPanelProps {
  options: DesignOptions;
  onChange: (newOptions: DesignOptions) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

// Helper to get hex color for visualization
const getDeckColorHex = (color: DeckColor) => {
    switch (color) {
        case DeckColor.Gray: return '#64748b';
        case DeckColor.Beige: return '#d6c0a2';
        case DeckColor.Red: return '#a85d4d';
        case DeckColor.White: return '#f1f5f9';
        default: return '#cbd5e1';
    }
};

const getPoolFinishColor = (finish: PoolFinish) => {
    switch (finish) {
        case PoolFinish.BlueSurf: return 'bg-cyan-400';
        case PoolFinish.Midnight: return 'bg-blue-900';
        case PoolFinish.Teal: return 'bg-teal-400';
        case PoolFinish.Sand: return 'bg-amber-200';
        case PoolFinish.Grey: return 'bg-slate-400';
        default: return 'bg-cyan-500';
    }
};

const getLightColorGlow = (color: LightingColor) => {
    switch (color) {
        case LightingColor.Blue: return 'shadow-[0_0_15px_#0ea5e9] border-sky-500 text-sky-400';
        case LightingColor.Purple: return 'shadow-[0_0_15px_#a855f7] border-purple-500 text-purple-400';
        case LightingColor.Gold: return 'shadow-[0_0_15px_#f59e0b] border-amber-500 text-amber-400';
        case LightingColor.White: return 'shadow-[0_0_15px_#ffffff] border-white text-white';
        case LightingColor.Multi: return 'shadow-[0_0_15px_#ec4899] border-pink-500 text-pink-400';
        default: return '';
    }
};

const ControlPanel: React.FC<ControlPanelProps> = ({ options, onChange, onGenerate, isGenerating }) => {

  const updateOption = <K extends keyof DesignOptions>(key: K, value: DesignOptions[K]) => {
    onChange({ ...options, [key]: value });
  };

  const toggleArrayItem = <T extends string>(currentList: T[], item: T): T[] => {
    return currentList.includes(item)
      ? currentList.filter(i => i !== item)
      : [...currentList, item];
  };

  return (
    <div className="glass-panel h-full overflow-y-auto flex flex-col border-l border-white/5 w-full lg:w-[400px]">
      
      {/* Header */}
      <div className="p-8 border-b border-white/5 sticky top-0 bg-slate-950/80 backdrop-blur-xl z-10">
        <div className="flex items-center text-gold-400 mb-2">
            <Sparkles className="w-4 h-4 mr-2" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Configuration</span>
        </div>
        <h2 className="text-3xl font-serif text-white">Design Studio</h2>
      </div>

      <div className="space-y-10 p-8 flex-1">
        
        {/* Shape Selection */}
        <section>
          <label className="flex items-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 pl-1">
            <Waves className="w-3 h-3 mr-2 text-water-400" /> Pool Architecture
          </label>
          <div className="grid grid-cols-1 gap-2">
            {Object.values(PoolShape).map((shape) => (
              <button
                key={shape}
                onClick={() => updateOption('shape', shape)}
                className={`relative px-5 py-4 rounded-lg text-sm font-medium text-left transition-all duration-300 border group overflow-hidden ${
                  options.shape === shape 
                    ? 'bg-slate-800 border-gold-500/50 text-white shadow-lg' 
                    : 'bg-slate-900/40 border-white/5 text-slate-400 hover:bg-slate-800 hover:border-white/20'
                }`}
              >
                <div className={`absolute left-0 top-0 bottom-0 w-1 transition-colors ${options.shape === shape ? 'bg-gold-500' : 'bg-transparent group-hover:bg-white/10'}`} />
                {shape}
              </button>
            ))}
          </div>
        </section>

        {/* Hydro Finish Lab (Pool Finish) */}
        <section>
            <label className="flex items-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 pl-1">
                <Droplets className="w-3 h-3 mr-2 text-cyan-400" /> Hydro Finish Lab
            </label>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {Object.values(PoolFinish).map((finish) => {
                    const isSelected = options.poolFinish === finish;
                    return (
                        <button
                            key={finish}
                            onClick={() => updateOption('poolFinish', finish)}
                            className={`flex-shrink-0 flex flex-col items-center gap-2 transition-all duration-300 ${isSelected ? 'scale-110' : 'opacity-60 hover:opacity-100'}`}
                            title={finish}
                        >
                            <div className={`w-10 h-10 rounded-full shadow-inner border-2 ${getPoolFinishColor(finish)} ${isSelected ? 'border-white ring-2 ring-white/20' : 'border-transparent'}`}></div>
                            <span className="text-[9px] text-slate-400 font-medium uppercase tracking-wider max-w-[60px] text-center truncate leading-tight">
                                {finish.split(' ')[0]}
                            </span>
                        </button>
                    )
                })}
            </div>
        </section>

        {/* Hardscape Studio (Materials & Colors) */}
        <section className="bg-white/5 p-4 rounded-xl border border-white/5">
            <label className="flex items-center text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 pl-1">
                <Layers className="w-3 h-3 mr-2 text-slate-400" /> Hardscape Studio
            </label>
            
            {/* Material Type */}
            <div className="mb-4">
                <span className="text-[9px] text-slate-500 uppercase font-bold mb-2 block">Surface Material</span>
                <div className="grid grid-cols-2 gap-2">
                    {Object.values(DeckMaterial).map((mat) => (
                        <button
                            key={mat}
                            onClick={() => updateOption('deckMaterial', mat)}
                            className={`text-[10px] py-2 px-3 rounded border text-center transition-colors ${
                                options.deckMaterial === mat 
                                ? 'bg-slate-700 border-slate-500 text-white' 
                                : 'bg-slate-900/50 border-transparent text-slate-500 hover:border-slate-700'
                            }`}
                        >
                            {mat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Material Color */}
            <div>
                <span className="text-[9px] text-slate-500 uppercase font-bold mb-2 block">Tones & Hues</span>
                <div className="flex gap-2">
                    {Object.values(DeckColor).map((col) => (
                         <button
                            key={col}
                            onClick={() => updateOption('deckColor', col)}
                            className={`h-8 flex-1 rounded border-2 transition-all ${
                                options.deckColor === col 
                                ? 'border-white ring-1 ring-black' 
                                : 'border-transparent opacity-70 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: getDeckColorHex(col) }}
                            title={col}
                        />
                    ))}
                </div>
            </div>
        </section>


        {/* Water Features */}
        <section>
          <label className="flex items-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 pl-1">
            <Waves className="w-3 h-3 mr-2 text-water-400" /> Aquatics
          </label>
          <div className="grid grid-cols-1 gap-2">
            {Object.values(WaterFeature).map((feature) => {
              const isSelected = options.waterFeatures.includes(feature);
              return (
                <button
                  key={feature}
                  onClick={() => updateOption('waterFeatures', toggleArrayItem(options.waterFeatures, feature))}
                  className={`flex items-center justify-between px-5 py-3 rounded-lg border transition-all group ${
                    isSelected 
                      ? 'bg-water-900/20 border-water-500/30 text-white' 
                      : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-300'
                  }`}
                >
                  <span className="text-sm">{feature}</span>
                  {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-water-400 shadow-[0_0_8px_#38bdf8]"></div>}
                </button>
              );
            })}
          </div>
        </section>

        {/* Hardscape Amenities */}
        <section>
          <label className="flex items-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 pl-1">
            <Hammer className="w-3 h-3 mr-2 text-slate-400" /> Amenities
          </label>
          <div className="flex flex-wrap gap-2">
            {Object.values(HardscapeFeature).map((item) => {
               const isSelected = options.hardscape.includes(item);
               return (
                <button
                  key={item}
                  onClick={() => updateOption('hardscape', toggleArrayItem(options.hardscape, item))}
                  className={`px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wide border transition-all ${
                    isSelected
                      ? 'bg-white text-slate-900 border-white'
                      : 'bg-transparent border-slate-700 text-slate-500 hover:border-slate-500 hover:text-slate-300'
                  }`}
                >
                  {item}
                </button>
               );
            })}
          </div>
        </section>

         {/* Lumière Engine (Lighting) */}
         <section className="bg-slate-900/80 p-4 rounded-xl border border-white/5 shadow-inner">
            <div className="flex items-center justify-between mb-4">
                <label className="flex items-center text-xs font-bold text-slate-300 uppercase tracking-widest pl-1">
                    <Zap className="w-3 h-3 mr-2 text-purple-400" /> Lumière Engine
                </label>
                <span className="text-[9px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/20">NIGHT FX</span>
            </div>
            
            {/* Time of Day Selector */}
            <div className="grid grid-cols-3 gap-2 mb-4">
                {[
                    { val: TimeOfDay.Day, icon: Sun },
                    { val: TimeOfDay.Sunset, icon: Sunset },
                    { val: TimeOfDay.Night, icon: Moon }
                ].map(({ val, icon: Icon }) => (
                    <button
                        key={val}
                        onClick={() => updateOption('timeOfDay', val)}
                        className={`flex flex-col items-center justify-center py-2 rounded border transition-all ${
                            options.timeOfDay === val
                            ? 'bg-slate-800 border-slate-600 text-white'
                            : 'bg-transparent border-transparent text-slate-600 hover:bg-slate-800/50'
                        }`}
                    >
                        <Icon className="w-4 h-4 mb-1" />
                        <span className="text-[9px] font-bold uppercase">{val.split(' ')[0]}</span>
                    </button>
                ))}
            </div>

            {/* LED Color Selector - Only active if not Day, or allow user to force it */}
            <div className={`transition-all duration-500 ${options.timeOfDay === TimeOfDay.Day ? 'opacity-40 pointer-events-none grayscale' : 'opacity-100'}`}>
                <span className="text-[9px] text-slate-500 uppercase font-bold mb-2 block text-center">LED Hue Spectrum</span>
                <div className="flex justify-between px-2">
                    {Object.values(LightingColor).map((col) => (
                        <button
                            key={col}
                            onClick={() => updateOption('lightingColor', col)}
                            className={`w-8 h-8 rounded-full border-2 transition-all duration-300 ${
                                options.lightingColor === col 
                                ? getLightColorGlow(col)
                                : 'border-slate-700 bg-slate-800 text-transparent'
                            }`}
                            title={col}
                        >
                            {options.lightingColor === col && <div className="w-2 h-2 bg-current rounded-full mx-auto animate-pulse" />}
                        </button>
                    ))}
                </div>
            </div>
        </section>


        {/* Notes */}
        <section>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 block pl-1">
                Custom Requirements
            </label>
            <textarea
                value={options.notes}
                onChange={(e) => updateOption('notes', e.target.value)}
                placeholder="Describe specific textures, unique focal points, or specialized accessibility needs..."
                className="w-full bg-slate-900/40 border border-white/10 rounded-lg p-5 text-sm text-white h-32 resize-none focus:ring-1 focus:ring-gold-500 outline-none placeholder-slate-600 transition-colors hover:border-white/20"
            />
        </section>

        {/* Partner Branding */}
        <section className="flex justify-center pt-4 border-t border-white/5">
          <KingdomBrandEmbed />
        </section>

      </div>

      <div className="p-6 border-t border-white/5 bg-slate-950 sticky bottom-0">
        <button
            onClick={onGenerate}
            disabled={isGenerating}
            className={`w-full py-5 rounded-lg font-bold text-sm uppercase tracking-widest shadow-lg transition-all transform active:scale-[0.98] flex items-center justify-center relative overflow-hidden group
            ${isGenerating 
                ? 'bg-slate-900 text-slate-500 cursor-not-allowed border border-slate-800' 
                : 'bg-white text-slate-900 hover:bg-slate-200'}
            `}
        >
            {isGenerating ? (
                <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-slate-500 mr-3"></div>
                    <span className="animate-pulse">Rendering...</span>
                </>
            ) : (
                <>
                    <span className="relative z-10 flex items-center">
                        Generate Visualization
                    </span>
                </>
            )}
        </button>
      </div>

    </div>
  );
};

export default ControlPanel;
