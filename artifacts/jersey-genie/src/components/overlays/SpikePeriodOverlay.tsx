import { motion } from "framer-motion";
import { useAppStore } from "../../lib/store";
import { useGetUserState } from "@workspace/api-client-react";

export function SpikePeriodOverlay() {
  const { setOverlay, sessionId, setPosition } = useAppStore();
  
  const { data: userState } = useGetUserState({ query: { enabled: !!sessionId } as any });
  
  const spikeEvents = userState?.spike_events || [];
  const activeSpike = spikeEvents.find(e => e.status === 'LIVE' || e.status === 'UPCOMING');

  if (!activeSpike) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-forest/90 backdrop-blur-lg flex items-center justify-center p-6"
    >
      <div className="w-full max-w-sm bg-void border border-gold/50 rounded-xl overflow-hidden shadow-[0_0_100px_rgba(201,168,76,0.2)]">
        <div className="bg-gold text-void font-bebas text-center py-2 tracking-widest text-xl">
          {activeSpike.status === 'LIVE' ? '🔥 LIVE SPIKE EVENT' : '⏳ UPCOMING SPIKE'}
        </div>
        
        <div className="p-6 flex flex-col items-center text-center">
          <h2 className="font-bebas text-4xl text-flare mb-4 leading-none">
            {activeSpike.team_a} <span className="text-gold text-2xl mx-2">VS</span> {activeSpike.team_b}
          </h2>
          
          <p className="font-grotesk text-bone mb-8 leading-relaxed">
            {activeSpike.narrative}
          </p>

          <button 
            onClick={() => {
              setOverlay(null);
              setPosition("kitroom");
            }}
            className="w-full h-14 bg-gold text-void font-bebas text-2xl tracking-widest rounded flex items-center justify-center hover:bg-flare transition-colors"
          >
            SPIN BEFORE IT ENDS
          </button>
          
          <button 
            onClick={() => setOverlay(null)}
            className="mt-4 font-bebas text-lg text-ash hover:text-flare tracking-widest transition-colors"
          >
            DISMISS
          </button>
        </div>
      </div>
    </motion.div>
  );
}
