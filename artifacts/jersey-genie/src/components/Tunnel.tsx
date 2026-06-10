import { motion } from "framer-motion";
import { useAppStore } from "../lib/store";
import { useGetUserState } from "@workspace/api-client-react";
import { formatXp } from "../lib/utils";
import { Bell } from "lucide-react";
import { PersistentNav } from "./PersistentNav";

export function Tunnel() {
  const { sessionId, sessionXp, setPosition, setOverlay, setSelectedClaimId } = useAppStore();
  const { data: userState } = useGetUserState({ query: { enabled: !!sessionId } as any });

  const claimedItems = userState?.claimed_items || [];
  const spikeEvents = userState?.spike_events || [];
  const activeSpike = spikeEvents.find(e => e.status === 'LIVE' || e.status === 'UPCOMING');

  return (
    <div className="w-full h-full flex flex-col relative text-bone">
      {/* Header */}
      <header className="h-[56px] flex items-center justify-between px-4 z-10 shrink-0">
        {/* Left: XP */}
        <div className="font-mono text-lg text-gold font-bold flex items-center gap-2 tracking-tight">
          ◆ {formatXp(sessionXp)}
        </div>

        {/* Centre: nav icons */}
        <PersistentNav />

        {/* Right: spike bell */}
        <button 
          onClick={() => activeSpike && setOverlay("spike")}
          className={`p-2 rounded-full transition-colors ${activeSpike ? 'text-forest animate-pulse bg-forest/20' : 'text-ash'}`}
        >
          <Bell size={20} />
        </button>
      </header>

      {/* Main Perspective Container */}
      <div className="flex-1 relative flex items-stretch perspective-1000 overflow-hidden">
        
        {/* Left Wall (Claimed Items) */}
        <div className="absolute left-0 top-0 bottom-0 w-1/4 bg-concrete/80 flex flex-col justify-end p-2 gap-2 transform origin-left rotate-y-[30deg] z-10 shadow-xl border-r border-ash/30">
          <div className="flex flex-col gap-2 h-full justify-end">
            {claimedItems.length === 0 ? (
              <div className="text-ash font-grotesk text-xs text-center border border-dashed border-ash/50 p-2 rounded">
                EMPTY SLOT
              </div>
            ) : (
              claimedItems.map((claim) => (
                <button
                  key={claim.id}
                  onClick={() => {
                    setSelectedClaimId(claim.id);
                    setOverlay("jersey-detail");
                  }}
                  className="bg-void border border-ash p-2 rounded text-left hover:border-gold transition-colors"
                >
                  <div className="font-bebas text-sm truncate">{claim.participant_id}</div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Wall (Locked Slots) */}
        <div className="absolute right-0 top-0 bottom-0 w-1/4 bg-concrete/80 flex flex-col justify-end p-2 gap-2 transform origin-right rotate-y-[-30deg] z-10 shadow-xl border-l border-ash/30">
          <div className="flex flex-col gap-2 h-full justify-end grayscale opacity-50">
            {[1, 2].map((i) => (
              <div key={i} className="text-ash font-grotesk text-xs text-center border border-dashed border-ash/50 p-2 rounded">
                LOCKED
              </div>
            ))}
          </div>
        </div>

        {/* Center Tunnel Opening */}
        <div className="absolute inset-0 flex items-center justify-center z-0">
          <button 
            onClick={() => setPosition("kitroom")}
            className="w-48 h-64 border-2 border-flare/20 bg-pitch/40 shadow-[0_0_50px_rgba(26,74,46,0.3)] flex items-center justify-center group overflow-hidden relative cursor-pointer"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-forest/40 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="text-flare font-bebas text-2xl tracking-widest relative z-10 group-hover:scale-110 transition-transform duration-500">
              ENTER KIT ROOM
            </div>
          </button>
        </div>

        {/* Perspective Floor/Ceiling Gradients */}
        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-void to-transparent pointer-events-none z-0" />
        <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-void to-transparent pointer-events-none z-0" />
      </div>

      {/* Footer CTA */}
      <div className="h-[88px] p-4 shrink-0 flex items-center justify-center z-20">
        <button 
          onClick={() => setPosition("kitroom")}
          className="w-full h-14 bg-forest text-flare font-bebas text-2xl tracking-wider flex items-center justify-center rounded shadow-lg active:scale-[0.98] transition-transform"
        >
          SPIN NOW →
        </button>
      </div>
    </div>
  );
}
