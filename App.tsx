
import React, { useState } from 'react';
import { AppState, DesignOptions, PoolShape, LandscapeStyle, SlopeAnalysis, TimeOfDay, UserProfile, LeadData, LeadDiscoveryData, PoolFinish, DeckMaterial, DeckColor, LightingColor } from './types';
import UploadZone from './components/UploadZone';
import ControlPanel from './components/ControlPanel';
import AnalysisOverlay from './components/AnalysisOverlay';
import ComparisonSlider from './components/ComparisonSlider';
import VideoGenerator from './components/VideoGenerator';
import KingdomLogo from './components/KingdomLogo';
import LeadCaptureAgent from './components/LeadCaptureAgent';
import AuthPage from './components/AuthPage';
import { analyzeTerrain, generatePoolVisualization, generateProjectSpecs } from './services/gemini';
import { submitLeadToCRM } from './services/emailService';
import { Download, RefreshCw, DollarSign, Calendar, HardHat, LogOut } from 'lucide-react';

const DEFAULT_OPTIONS: DesignOptions = {
  shape: PoolShape.Rectangle,
  style: LandscapeStyle.Modern,
  waterFeatures: [],
  hardscape: [],
  poolFinish: PoolFinish.BlueSurf,
  deckMaterial: DeckMaterial.Travertine,
  deckColor: DeckColor.Beige,
  lightingColor: LightingColor.Blue,
  timeOfDay: TimeOfDay.Day,
  notes: ''
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    step: 'auth',
    user: null,
    originalImage: null,
    analysis: null,
    options: DEFAULT_OPTIONS,
    generatedImage: null,
    projectSpecs: null,
    videoUrl: null,
    error: null
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [generating, setGenerating] = useState(false);

  const handleLogin = (user: UserProfile) => {
    setState(prev => ({ ...prev, user, step: 'upload' }));
  };

  const handleLogout = () => {
      setState({
          step: 'auth',
          user: null,
          originalImage: null,
          analysis: null,
          options: DEFAULT_OPTIONS,
          generatedImage: null,
          projectSpecs: null,
          videoUrl: null,
          error: null
      });
  };

  const handleImageUpload = async (base64: string) => {
    setState(prev => ({ ...prev, originalImage: base64, step: 'analyze' }));
    
    // Start Analysis
    setAnalyzing(true);
    try {
      const result = await analyzeTerrain(base64);
      setState(prev => ({ ...prev, analysis: result }));
    } catch (e) {
      console.error(e);
      setState(prev => ({ 
        ...prev, 
        analysis: {
          hasSlope: false, 
          description: "Standard terrain assumed.", 
          recommendation: "Standard excavation.",
          gradeDifficulty: 'Low'
        } 
      }));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAnalysisComplete = () => {
    setState(prev => ({ ...prev, step: 'design' }));
  };

  const handleGenerate = async () => {
    if (!state.originalImage) return;
    
    setGenerating(true);
    // Switch to 'generating' step to show the Lead Capture Agent
    setState(prev => ({ ...prev, step: 'generating', generatedImage: null }));

    try {
      // Run parallel requests: Image Gen + Project Spec Gen
      const [resultImage, specs] = await Promise.all([
          generatePoolVisualization(state.originalImage, state.options, state.analysis),
          generateProjectSpecs(state.analysis, state.options)
      ]);

      // Update state with results
      setState(prev => ({ 
          ...prev, 
          generatedImage: resultImage, 
          projectSpecs: specs,
          videoUrl: null, 
      }));
    } catch (e) {
        console.error(e);
        alert("Generation failed. Please check your connection or API limits.");
        setState(prev => ({ ...prev, step: 'design' })); // Go back on error
    } finally {
      setGenerating(false);
    }
  };

  const handleDiscoveryComplete = async (discoveryData: LeadDiscoveryData) => {
    if (!state.user) return;

    // Merge User Profile with Discovery Data
    const fullLeadData: LeadData = {
        ...state.user,
        ...discoveryData,
        zipCode: state.user.city // Fallback/Mapping
    };

    // Send data to service@serenitycustompools.com via our service
    await submitLeadToCRM(fullLeadData);
  };

  const handleShowResult = () => {
      setState(prev => ({ ...prev, step: 'result' }));
  };

  const handleDownload = () => {
    if (state.generatedImage) {
      const link = document.createElement('a');
      link.href = state.generatedImage;
      link.download = `serenity-vision-design-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const resetDesign = () => {
    setState(prev => ({
      ...prev,
      step: 'upload',
      originalImage: null,
      analysis: null,
      options: DEFAULT_OPTIONS,
      generatedImage: null,
      projectSpecs: null,
      videoUrl: null,
      error: null
    }));
  };

  // If not authenticated, show Auth Page
  if (state.step === 'auth') {
      return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans overflow-hidden selection:bg-cyan-500/30">
      
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-20 z-50 transition-all duration-300 border-b border-white/5 bg-slate-950/50 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
            <div className="flex items-center gap-4 group cursor-default">
                {/* Kingdom AI Logo */}
                <div className="transition-transform duration-500 group-hover:rotate-12">
                    <KingdomLogo className="h-10 w-auto" />
                </div>
                <div className="flex flex-col justify-center">
                    <h1 className="text-xl font-serif text-white tracking-tight leading-none">
                        SerenityVision
                    </h1>
                    <span className="text-[10px] font-bold tracking-[0.2em] text-cyan-400 uppercase opacity-80 group-hover:opacity-100 transition-opacity">
                        Powered by Kingdom AI
                    </span>
                </div>
            </div>
            <div className="flex items-center gap-4">
                {state.user && (
                    <div className="hidden md:block text-xs text-slate-500 mr-2">
                        Welcome, {state.user.firstName}
                    </div>
                )}
                {state.step !== 'upload' && (
                    <button 
                        onClick={resetDesign} 
                        className="text-xs font-medium text-slate-400 hover:text-white transition-colors flex items-center px-4 py-2 rounded-full hover:bg-white/5 border border-transparent hover:border-white/10"
                    >
                        <RefreshCw className="w-3 h-3 mr-2" /> New Design
                    </button>
                )}
                <button 
                    onClick={handleLogout}
                    className="text-xs font-medium text-red-400 hover:text-red-300 transition-colors flex items-center px-3 py-2"
                    title="Logout"
                >
                    <LogOut className="w-4 h-4" />
                </button>
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative flex overflow-hidden pt-20">
        
        {/* Left Panel - Upload or Preview */}
        <div className={`flex-1 relative flex flex-col transition-all duration-700 ease-in-out ${state.step === 'design' ? 'lg:mr-[400px]' : ''}`}>
            
            {/* Step: Upload */}
            {state.step === 'upload' && (
                <div className="flex-1 flex items-center justify-center relative overflow-hidden">
                    {/* High-end Background with parallax feel */}
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1600596542815-e32c12e32354?auto=format&fit=crop&q=80')] bg-cover bg-center scale-105 blur-[2px] brightness-50"></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/30"></div>
                    
                    <div className="z-10 w-full max-w-4xl mx-auto px-4 flex flex-col items-center">
                        <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-10 duration-1000">
                            {/* Large Logo for Impact */}
                            <div className="flex justify-center mb-8">
                                <KingdomLogo className="h-24 w-auto drop-shadow-2xl" withText={false} />
                            </div>
                            <h2 className="text-6xl md:text-7xl font-serif text-white mb-6 leading-tight drop-shadow-2xl">
                                Define Your <br/>
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-gold-200 italic">Masterpiece</span>
                            </h2>
                            <p className="text-lg text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
                                Hello {state.user?.firstName}. Ready to transform your property? <br/>
                                Upload your site photo to begin the AI analysis.
                            </p>
                        </div>
                        <UploadZone onImageSelected={handleImageUpload} />
                    </div>
                </div>
            )}

            {/* Step: Analysis & Design Preview */}
            {(state.step === 'analyze' || state.step === 'design') && state.originalImage && (
                <div className="absolute inset-0 p-4 md:p-8 flex items-center justify-center bg-slate-950">
                    {state.step === 'analyze' ? (
                        <AnalysisOverlay 
                            imageSrc={state.originalImage} 
                            analysis={state.analysis}
                            isLoading={analyzing}
                            onComplete={handleAnalysisComplete}
                        />
                    ) : (
                        <div className="relative w-full h-full max-w-6xl bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-white/10 group">
                           <img src={state.originalImage} className="w-full h-full object-contain bg-black" alt="Original" />
                           
                           {/* Watermark / Overlay Info */}
                           <div className="absolute top-6 left-6 glass-panel px-4 py-2 rounded-full text-xs font-bold text-white flex items-center gap-2">
                                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                LIVE PREVIEW
                           </div>
                        </div>
                    )}
                </div>
            )}

            {/* Step: Generating (Discovery Agent) OR Result */}
            {(state.step === 'result' || state.step === 'generating') && (
                <div className="absolute inset-0 z-20 bg-slate-950 flex flex-col animate-in fade-in duration-500">
                    
                    {/* Split View: Image & Info */}
                    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                        
                        {/* Main Visualizer Area */}
                        <div className="flex-1 relative bg-black">
                            {state.step === 'result' && state.generatedImage && state.originalImage ? (
                                <div className="w-full h-full relative group animate-in fade-in duration-1000">
                                    <ComparisonSlider beforeImage={state.originalImage} afterImage={state.generatedImage} />
                                    
                                    {/* Floating Actions */}
                                    <div className="absolute top-8 right-8 flex gap-3 z-30">
                                        <button 
                                            onClick={() => setState(prev => ({...prev, step: 'design'}))} 
                                            className="px-6 py-3 bg-black/60 backdrop-blur-md rounded-lg text-white hover:bg-black/80 border border-white/10 transition-all hover:border-white/30 text-xs font-bold uppercase tracking-widest"
                                        >
                                            Edit Config
                                        </button>
                                        <button 
                                            onClick={handleDownload}
                                            className="px-6 py-3 bg-white text-black rounded-lg hover:bg-gray-200 transition-all text-xs font-bold uppercase tracking-widest shadow-xl shadow-white/10 flex items-center"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Export HD
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                // Generating / Lead Capture State
                                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 relative overflow-hidden">
                                    {/* Background Effects */}
                                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
                                    <div className="absolute inset-0 bg-slate-950/90"></div>
                                    <div className="absolute top-0 left-0 right-0 h-1 bg-slate-800">
                                        <div className="h-full bg-cyan-500 animate-[progress_15s_ease-in-out_infinite] w-full origin-left scale-x-0"></div>
                                    </div>
                                    
                                    {/* Ghost Image Background */}
                                    <div className="absolute inset-0 opacity-10 blur-md scale-110">
                                        <img src={state.originalImage || ''} className="w-full h-full object-cover" />
                                    </div>

                                    <div className="relative z-20 w-full px-4">
                                        <div className="mb-8 text-center">
                                             <span className="text-cyan-400 font-mono text-xs uppercase tracking-widest animate-pulse">
                                                {state.generatedImage ? 'RENDERING COMPLETE' : 'GENERATING VISUALIZATION...'}
                                             </span>
                                        </div>
                                        
                                        {/* The AI Agent */}
                                        {state.user && (
                                            <LeadCaptureAgent 
                                                isReady={!!state.generatedImage} 
                                                userProfile={state.user}
                                                onComplete={handleDiscoveryComplete}
                                                onShowResult={handleShowResult}
                                            />
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Project Insights Panel (Only visible in result step) */}
                        {state.step === 'result' && state.projectSpecs && (
                            <div className="lg:w-[400px] bg-slate-950 border-l border-white/5 flex flex-col overflow-hidden relative animate-in slide-in-from-right duration-700">
                                {/* Blueprint Grid Background */}
                                <div className="absolute inset-0 opacity-5 pointer-events-none bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
                                
                                <div className="p-8 border-b border-white/5 relative z-10 bg-slate-950/80 backdrop-blur-xl">
                                    <h3 className="text-2xl font-serif text-white mb-1">Project Insights</h3>
                                    <div className="flex items-center text-cyan-500 text-xs uppercase tracking-widest gap-2">
                                        <KingdomLogo className="w-4 h-4" />
                                        <span>AI Construction Consultant</span>
                                    </div>
                                </div>

                                <div className="overflow-y-auto p-8 space-y-8 relative z-10 flex-1">
                                    
                                    {/* Metrics Grid */}
                                    <div className="grid grid-cols-1 gap-4">
                                        <div className="bg-white/5 rounded-lg p-6 border border-white/5 hover:border-gold-500/30 transition-colors">
                                            <div className="flex items-center mb-2 text-gold-400">
                                                <DollarSign className="w-4 h-4 mr-2" />
                                                <span className="text-[10px] font-bold uppercase tracking-widest">Est. Investment</span>
                                            </div>
                                            <div className="text-3xl font-serif text-white">{state.projectSpecs.costEstimate}</div>
                                        </div>
                                        
                                        <div className="bg-white/5 rounded-lg p-6 border border-white/5">
                                            <div className="flex items-center mb-2 text-cyan-400">
                                                <Calendar className="w-4 h-4 mr-2" />
                                                <span className="text-[10px] font-bold uppercase tracking-widest">Project Duration</span>
                                            </div>
                                            <div className="text-xl font-medium text-white">{state.projectSpecs.timeline}</div>
                                            <div className="w-full bg-slate-800 h-1 mt-4 rounded-full overflow-hidden">
                                                <div className="bg-cyan-500 h-full w-2/3 rounded-full"></div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Notes List */}
                                    <div>
                                        <div className="flex items-center mb-4 text-slate-400 border-b border-white/5 pb-2">
                                            <HardHat className="w-4 h-4 mr-2" />
                                            <span className="text-[10px] font-bold uppercase tracking-widest">Engineering Notes</span>
                                        </div>
                                        <ul className="space-y-4">
                                            {state.projectSpecs.constructionNotes.map((note, i) => (
                                                <li key={i} className="flex items-start text-sm text-slate-300 font-light leading-relaxed group">
                                                    <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full mt-2 mr-3 group-hover:scale-150 transition-transform shadow-[0_0_8px_#22d3ee]"></span>
                                                    {note}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    {/* 3D Generator */}
                                    {state.generatedImage && (
                                        <div className="pt-4 border-t border-white/5">
                                            <VideoGenerator 
                                                image={state.generatedImage}
                                                videoUrl={state.videoUrl}
                                                onVideoGenerated={(url) => setState(prev => ({...prev, videoUrl: url}))}
                                            />
                                        </div>
                                    )}
                                </div>
                                
                                <div className="p-6 border-t border-white/5 bg-slate-950 relative z-10">
                                    <button className="w-full py-4 bg-white text-slate-950 hover:bg-slate-200 rounded-lg text-xs font-bold uppercase tracking-widest transition-colors">
                                        Request Formal Proposal
                                    </button>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            )}

        </div>

        {/* Right Panel - Controls (Desktop) */}
        {state.step === 'design' && (
            <div className="hidden lg:block absolute right-0 top-20 bottom-0 w-[400px] z-10 animate-in slide-in-from-right duration-700 shadow-2xl">
                <ControlPanel 
                    options={state.options} 
                    onChange={(newOpts) => setState(prev => ({ ...prev, options: newOpts }))}
                    onGenerate={handleGenerate}
                    isGenerating={generating}
                />
            </div>
        )}
        
        {/* Mobile Controls Sheet */}
        {state.step === 'design' && (
            <div className="lg:hidden absolute bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-xl border-t border-white/10 p-6 z-20 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
               <button
                    onClick={handleGenerate}
                    className="w-full py-5 bg-white text-slate-900 rounded-lg font-bold uppercase tracking-widest shadow-lg flex items-center justify-center"
                >
                    Generate Visualization
                </button>
                <p className="text-center text-[10px] text-slate-500 mt-4 uppercase tracking-widest">Switch to desktop for full design studio</p>
            </div>
        )}

      </main>
    </div>
  );
};

export default App;
