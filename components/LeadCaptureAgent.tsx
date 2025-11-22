
import React, { useState, useEffect, useRef } from 'react';
import { Send, ArrowRight, CheckCircle, Sparkles, MessageSquare } from 'lucide-react';
import KingdomLogo from './KingdomLogo';
import { UserProfile, LeadDiscoveryData } from '../types';

interface LeadCaptureAgentProps {
  isReady: boolean;
  userProfile: UserProfile;
  onComplete: (data: LeadDiscoveryData) => void;
  onShowResult: () => void;
}

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
}

const LeadCaptureAgent: React.FC<LeadCaptureAgentProps> = ({ isReady, userProfile, onComplete, onShowResult }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [step, setStep] = useState(0); // 0: Intro/Budget, 1: Timeline, 2: Motivation, 3: Done
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [discoveryData, setDiscoveryData] = useState<LeadDiscoveryData>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Initial Greeting - Using the User's Name immediately
  useEffect(() => {
    const timer = setTimeout(() => {
      addAiMessage(`Hi ${userProfile.firstName}! I'm rendering your design now. While we wait (approx 20s), I have a few quick questions to help our estimators.`);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const addAiMessage = (text: string) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'ai', text }]);
    }, 1500);
  };

  const handleSend = () => {
    if (!input.trim()) return;

    // Add User Message
    const userMsg = input.trim();
    setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'user', text: userMsg }]);
    setInput('');

    // Discovery Logic
    if (step === 0) {
      // Asking about Timeline
      addAiMessage("Thanks. First, when are you hoping to have your new pool ready to swim in?");
      setStep(1);
    } else if (step === 1) {
      // Captured Timeline -> Ask Budget
      setDiscoveryData(prev => ({ ...prev, timeline: userMsg }));
      addAiMessage("Got it. To help us recommend the right materials in your final report, what is your estimated project budget range?");
      setStep(2);
    } else if (step === 2) {
      // Captured Budget -> Ask Motivation
      setDiscoveryData(prev => ({ ...prev, budgetRange: userMsg }));
      addAiMessage("Helpful. Last question: Is this project for a new home build, a renovation, or just adding family fun?");
      setStep(3);
    } else if (step === 3) {
      // Captured Motivation -> Done
      const finalData = { ...discoveryData, motivation: userMsg };
      setDiscoveryData(finalData);
      setStep(4);
      onComplete(finalData);
      addAiMessage("Perfect. I've tailored your construction estimate based on these details. Your visualization is ready!");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  return (
    <div className="w-full max-w-md mx-auto bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[500px] relative animate-in zoom-in duration-500">
      {/* Header */}
      <div className="bg-slate-950/80 p-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3">
            <div className="relative">
                <KingdomLogo className="w-8 h-8" />
                <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-slate-900 animate-pulse"></div>
            </div>
            <div>
                <h3 className="text-white font-serif font-bold leading-none">Discovery Agent</h3>
                <span className="text-[10px] text-cyan-400 uppercase tracking-wider">Live Session</span>
            </div>
        </div>
        <button onClick={onShowResult} className="text-slate-500 hover:text-white transition-colors text-xs uppercase font-bold tracking-wider">
            Skip Chat
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-slate-900/50 to-slate-950/50">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div 
              className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed animate-in fade-in slide-in-from-bottom-2 ${
                msg.sender === 'user' 
                  ? 'bg-cyan-600 text-white rounded-br-none' 
                  : 'bg-slate-800 border border-white/10 text-slate-200 rounded-bl-none'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-800 border border-white/10 p-3 rounded-2xl rounded-bl-none flex gap-1">
              <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-100"></div>
              <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-200"></div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input / Action Area */}
      <div className="p-4 bg-slate-950 border-t border-white/5 relative z-10">
        {step === 4 ? (
            <div className="text-center py-4 animate-in fade-in">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-500/20 text-green-400 mb-3">
                    <CheckCircle className="w-6 h-6" />
                </div>
                <p className="text-slate-300 text-sm mb-4">Project Specs Updated.</p>
                <button 
                    onClick={onShowResult}
                    disabled={!isReady}
                    className={`w-full py-3 rounded-lg font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all ${
                        isReady 
                        ? 'bg-white text-slate-950 hover:bg-cyan-50 shadow-[0_0_20px_rgba(255,255,255,0.2)]' 
                        : 'bg-slate-800 text-slate-500 cursor-wait'
                    }`}
                >
                    {isReady ? (
                        <>
                            View Visualization <Sparkles className="w-4 h-4 text-gold-400" />
                        </>
                    ) : (
                        <>Rendering Final Details...</>
                    )}
                </button>
            </div>
        ) : (
            <div className="relative">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={step === 2 ? "e.g. $80k - $100k" : "Type your answer..."}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-4 py-3 pr-12 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none placeholder-slate-600 transition-all"
                    autoFocus
                />
                <button 
                    onClick={handleSend}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500 transition-colors"
                >
                    <Send className="w-4 h-4" />
                </button>
            </div>
        )}
        
        {/* Ready Notification floating if chat not done */}
        {isReady && step !== 4 && (
            <div className="absolute -top-16 left-0 right-0 px-4 flex justify-center pointer-events-none">
                <button 
                    onClick={onShowResult}
                    className="pointer-events-auto bg-gold-500 text-slate-950 px-4 py-2 rounded-full text-xs font-bold shadow-xl flex items-center gap-2 animate-bounce"
                >
                    Result Ready! Click to View <ArrowRight className="w-3 h-3" />
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default LeadCaptureAgent;
