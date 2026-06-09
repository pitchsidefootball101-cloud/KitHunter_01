import { useAppStore } from "../lib/store";
import { formatXp } from "../lib/utils";
import { Lock } from "lucide-react";

export function Cabinet() {
  const { sessionXp, setPosition } = useAppStore();

  return (
    <div className="w-full h-full flex flex-col bg-void text-bone relative overflow-hidden">
      {/* Header */}
      <header className="h-[72px] flex items-center justify-between px-6 shrink-0 border-b border-ash/30">
        <div className="font-bebas text-2xl tracking-widest text-gold">THE CABINET</div>
        <div className="font-mono text-lg text-flare">◆ {formatXp(sessionXp)}</div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-8">
        
        <div className="grid grid-cols-2 gap-4 w-full max-w-sm mx-auto">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="aspect-square bg-concrete border border-ash/20 rounded-lg flex items-center justify-center relative overflow-hidden">
              {/* Silhouette */}
              <div className="w-2/3 h-2/3 bg-void/50 rounded-full blur-xl absolute" />
              <Lock className="text-ash/50 relative z-10" size={32} strokeWidth={1.5} />
            </div>
          ))}
        </div>

        <div className="text-center space-y-2">
          <h3 className="font-bebas text-xl text-flare tracking-widest">
            UNLOCKS WHEN YOU'RE READY.
          </h3>
          <p className="font-bebas text-xl text-ash tracking-widest">
            KEEP SPINNING.
          </p>
        </div>
      </div>

      {/* Footer Nav */}
      <div className="h-[72px] shrink-0 border-t border-ash/30 flex items-center justify-start px-6">
        <button 
          onClick={() => setPosition("kitroom")}
          className="font-bebas text-lg text-ash hover:text-flare transition-colors tracking-widest"
        >
          ← BACK TO KIT ROOM
        </button>
      </div>
    </div>
  );
}
