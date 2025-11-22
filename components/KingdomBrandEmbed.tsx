import React from 'react';

const KingdomBrandEmbed: React.FC = () => {
  return (
    <div className="w-full flex flex-col items-center justify-center py-6">
        {/* Container to constrain the embed size */}
        <div className="relative w-32 group">
             {/* Subtle glow effect */}
             <div className="absolute -inset-4 bg-cyan-500/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition duration-1000"></div>
             
             {/* Embed Wrapper provided by Canva (converted to React style) */}
             <div style={{
                 position: 'relative',
                 width: '100%',
                 height: '0',
                 paddingTop: '100.0000%',
                 paddingBottom: 0,
                 boxShadow: '0 2px 8px 0 rgba(63,69,81,0.16)',
                 marginTop: '1.6em',
                 marginBottom: '0.9em',
                 overflow: 'hidden',
                 borderRadius: '8px',
                 willChange: 'transform'
             }} className="bg-slate-900 border border-white/10">
              <iframe
                loading="lazy"
                style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    top: 0,
                    left: 0,
                    border: 'none',
                    padding: 0,
                    margin: 0
                }}
                src="https://www.canva.com/design/DAG4pO2T16s/_X8j2LTqGPCJ_isubTqNMg/view?embed"
                allowFullScreen
                title="Kingdom AI Robot Illustration"
              />
            </div>

            {/* Text Link */}
            <div className="text-center">
                <a 
                    href="https://www.canva.com/design/DAG4pO2T16s/_X8j2LTqGPCJ_isubTqNMg/view?utm_content=DAG4pO2T16s&utm_campaign=designshare&utm_medium=embeds&utm_source=link" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[9px] font-bold uppercase tracking-widest text-slate-500 hover:text-cyan-400 transition-colors block mt-1"
                >
                    Kingdom AI Tech
                </a>
            </div>
        </div>
    </div>
  );
};

export default KingdomBrandEmbed;