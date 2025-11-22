
import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import KingdomLogo from './KingdomLogo';
import { ArrowRight, Play, ShieldCheck, MapPin } from 'lucide-react';

// Declare Google for TypeScript
declare const google: any;

interface AuthPageProps {
  onLogin: (profile: UserProfile) => void;
}

// Helper to decode JWT without external library
const parseJwt = (token: string) => {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return null;
  }
};

const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [isGoogleAuthenticated, setIsGoogleAuthenticated] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    city: '',
    state: '',
    picture: ''
  });

  // Initialize Google Sign In
  useEffect(() => {
    const handleGoogleCredentialResponse = (response: any) => {
      const data = parseJwt(response.credential);
      if (data) {
        setFormData(prev => ({
          ...prev,
          firstName: data.given_name,
          lastName: data.family_name,
          email: data.email,
          picture: data.picture
        }));
        setIsGoogleAuthenticated(true);
      }
    };

    // Note: Replace "YOUR_GOOGLE_CLIENT_ID" with your actual Google Cloud Client ID for production
    // If specific ID isn't available in this demo env, the button might show but fail to finalize auth.
    if (typeof google !== 'undefined') {
      google.accounts.id.initialize({
        client_id: "YOUR_GOOGLE_CLIENT_ID_HERE", // TODO: Add your Client ID here
        callback: handleGoogleCredentialResponse
      });
      
      // Render the button if the container exists
      const btnDiv = document.getElementById("googleSignInBtn");
      if (btnDiv) {
        google.accounts.id.renderButton(
          btnDiv,
          { theme: "filled_black", size: "large", width: "100%", text: "continue_with" } 
        );
      }
    }
  }, [isGoogleAuthenticated]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.email && formData.firstName && formData.city && formData.state) {
      onLogin(formData);
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-950 flex items-center justify-center">
      
      {/* Background Video */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-slate-950/70 z-10"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent z-10"></div>
        
        <video 
          autoPlay 
          loop 
          muted 
          playsInline
          className="w-full h-full object-cover"
          src="https://player.vimeo.com/external/451837532.sd.mp4?s=28d12416b0965d30eb0083fc99965832f6560da1&profile_id=164&oauth2_token_id=57447761"
        />
      </div>

      <div className="relative z-20 w-full max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center h-full">
        
        {/* Left Side: Branding & Value Prop */}
        <div className="hidden lg:block space-y-8 animate-in slide-in-from-left duration-1000">
          <div className="flex items-center gap-3 mb-6">
             <KingdomLogo className="w-12 h-12" />
             <div>
                <h1 className="text-3xl font-serif font-bold text-white leading-none">SerenityVision</h1>
                <span className="text-xs text-cyan-400 uppercase tracking-[0.3em] font-bold">Powered by Kingdom AI</span>
             </div>
          </div>
          
          <h2 className="text-6xl font-serif text-white leading-tight">
            Visualize Your <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-500">Dream Backyard</span>
            <br/>In Seconds.
          </h2>
          
          <p className="text-lg text-slate-300 font-light max-w-md leading-relaxed">
            Experience our new 3D Drone Flythrough technology. Upload a photo of your yard and let our AI generate a photorealistic design and cost estimate instantly.
          </p>

          <div className="flex items-center gap-4 pt-4">
            <div className="flex -space-x-4">
               {[1,2,3,4].map(i => (
                 <div key={i} className="w-10 h-10 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-xs text-white font-bold">
                   AI
                 </div>
               ))}
            </div>
            <div className="text-sm text-slate-400">
              <span className="text-white font-bold">1,200+</span> designs generated this week
            </div>
          </div>
        </div>

        {/* Right Side: Sign Up Form */}
        <div className="w-full max-w-md mx-auto lg:ml-auto">
          <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 p-8 rounded-2xl shadow-2xl animate-in slide-in-from-bottom duration-700">
            
            <div className="lg:hidden flex justify-center mb-6">
                <KingdomLogo className="w-10 h-10" />
            </div>

            {/* Conditional Header */}
            {!isGoogleAuthenticated ? (
                <div className="mb-6">
                    <h3 className="text-2xl font-bold text-white mb-2">Design Studio Access</h3>
                    <p className="text-sm text-slate-400">Create an account or sign in to unlock the visualization engine.</p>
                </div>
            ) : (
                <div className="mb-6 flex flex-col items-center text-center animate-in zoom-in duration-300">
                    {formData.picture && (
                        <img src={formData.picture} alt="Profile" className="w-16 h-16 rounded-full border-2 border-cyan-500 mb-3 shadow-lg shadow-cyan-500/20" />
                    )}
                    <h3 className="text-xl font-bold text-white mb-1">Welcome, {formData.firstName}!</h3>
                    <p className="text-sm text-slate-400">We just need your location to customize the design specs.</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Full Registration Form (Hidden if Google Auth Successful) */}
              {!isGoogleAuthenticated && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">First Name</label>
                            <input 
                                required
                                type="text" 
                                value={formData.firstName}
                                onChange={e => setFormData({...formData, firstName: e.target.value})}
                                className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-500 transition-colors"
                                placeholder="Jane"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Last Name</label>
                            <input 
                                required
                                type="text" 
                                value={formData.lastName}
                                onChange={e => setFormData({...formData, lastName: e.target.value})}
                                className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-500 transition-colors"
                                placeholder="Doe"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                        <input 
                            required
                            type="email" 
                            value={formData.email}
                            onChange={e => setFormData({...formData, email: e.target.value})}
                            className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-500 transition-colors"
                            placeholder="jane@example.com"
                        />
                    </div>
                  </>
              )}

              {/* Google Sign In Button container */}
              {!isGoogleAuthenticated && (
                  <div className="pt-2">
                      <div id="googleSignInBtn" className="w-full"></div>
                      <div className="relative flex py-3 items-center">
                        <div className="flex-grow border-t border-slate-700"></div>
                        <span className="flex-shrink mx-4 text-xs text-slate-500 uppercase">Or enter details manually</span>
                        <div className="flex-grow border-t border-slate-700"></div>
                      </div>
                  </div>
              )}

              {/* Location Fields (Always Required) */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
                    City {isGoogleAuthenticated && <MapPin className="w-3 h-3 ml-1 text-cyan-400" />}
                  </label>
                  <input 
                    required
                    type="text" 
                    value={formData.city}
                    onChange={e => setFormData({...formData, city: e.target.value})}
                    className={`w-full bg-slate-950/50 border rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-500 transition-colors ${isGoogleAuthenticated ? 'border-cyan-500/50 bg-cyan-900/10' : 'border-slate-700'}`}
                    placeholder="Austin"
                    autoFocus={isGoogleAuthenticated}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">State</label>
                  <input 
                    required
                    type="text" 
                    value={formData.state}
                    onChange={e => setFormData({...formData, state: e.target.value})}
                    className={`w-full bg-slate-950/50 border rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-500 transition-colors ${isGoogleAuthenticated ? 'border-cyan-500/50 bg-cyan-900/10' : 'border-slate-700'}`}
                    placeholder="TX"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold uppercase tracking-widest py-4 rounded-lg mt-4 shadow-lg shadow-cyan-900/20 flex items-center justify-center gap-2 group transition-all"
              >
                {isGoogleAuthenticated ? 'Complete & Enter Studio' : 'Start Your Design'} 
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-center gap-2 text-xs text-slate-500">
               <ShieldCheck className="w-3 h-3" />
               <span>Data encrypted & secure. No spam policy.</span>
            </div>

          </div>
          
          {/* Video Feature Callout */}
          <div className="mt-6 flex items-center justify-end gap-3 opacity-80">
             <span className="text-[10px] uppercase tracking-widest text-white font-bold">Featured: 3D Drone Engine v2.1</span>
             <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/20">
                <Play className="w-3 h-3 text-white fill-white" />
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AuthPage;