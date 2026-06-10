import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "../lib/store";
import { formatXp } from "../lib/utils";
import { Lock } from "lucide-react";

const VINTAGE_JERSEYS = [
  { id: "bra-1970", team: "Brazil", year: "1970", description: "Classic saffron — the Pelé era kit" },
  { id: "ger-1990", team: "Germany", year: "1990", description: "World Cup winners — iconic white" },
  { id: "arg-1986", team: "Argentina", year: "1986", description: "Maradona's hand of god shirt" },
  { id: "fra-1998", team: "France", year: "1998", description: "Zidane's home triumph" },
  { id: "ita-1982", team: "Italy", year: "1982", description: "Azzurri — Paolo Rossi era" },
];

function PinShelf({ type, label, color, description }: { type: string; label: string; color: string; description: string }) {
  return (
    <div className={`border ${color} rounded p-2 mb-2`}>
      <div className="flex items-center gap-1 mb-1">
        <span className="font-mono text-xs">{type === "digital" ? "◆" : "★"}</span>
        <span className="font-bebas text-xs tracking-wider">{label}</span>
      </div>
      <div className="flex gap-1 flex-wrap min-h-[24px]">
        <div className="font-grotesk text-[9px] text-ash/60">{description}</div>
      </div>
    </div>
  );
}

export function Locker() {
  const { sessionXp, setPosition } = useAppStore();
  const [jerseyIdx, setJerseyIdx] = useState(0);
  const locked = true; // Loop 1 — locker locked at launch

  const jersey = VINTAGE_JERSEYS[jerseyIdx];

  return (
    <div className="w-full h-full flex flex-col bg-void text-bone relative overflow-hidden">
      {/* Header */}
      <header className="h-[56px] flex items-center justify-between px-4 shrink-0 border-b border-ash/30">
        <div className="font-mono text-gold font-bold flex items-center gap-1.5">
          ◆ {formatXp(sessionXp)}
        </div>
        <div className="font-bebas text-lg text-flare tracking-widest">THE LOCKER</div>
        <div className="w-10" />
      </header>

      {/* Main locker layout */}
      <div className="flex-1 flex gap-3 px-3 pt-4 pb-2 overflow-hidden">
        {/* Left: Jersey rack */}
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="font-grotesk text-[9px] text-ash uppercase tracking-widest mb-2">Jersey Rack</div>
          
          {/* Jersey viewer */}
          <div className="border border-ash/30 rounded-lg flex-1 flex flex-col overflow-hidden relative">
            {locked && (
              <div className="absolute inset-0 bg-void/80 z-10 flex flex-col items-center justify-center p-4 text-center">
                <Lock className="text-ash/50 mb-3" size={28} strokeWidth={1.5} />
                <div className="font-bebas text-lg text-flare tracking-wider leading-tight">
                  UNLOCKS WHEN YOU'RE READY.
                </div>
                <div className="font-bebas text-base text-ash tracking-wider mt-1">
                  KEEP SPINNING.
                </div>
              </div>
            )}

            <div className="bg-concrete/40 flex items-center justify-between px-3 py-2 shrink-0">
              <button
                onClick={() => setJerseyIdx(i => Math.max(0, i - 1))}
                disabled={jerseyIdx === 0}
                className="text-ash hover:text-flare disabled:opacity-20 font-mono text-sm"
              >◀</button>
              <div className="text-center">
                <div className="font-bebas text-sm text-flare tracking-wider">{jersey.team}</div>
                <div className="font-mono text-[9px] text-ash">{jersey.year}</div>
              </div>
              <button
                onClick={() => setJerseyIdx(i => Math.min(VINTAGE_JERSEYS.length - 1, i + 1))}
                disabled={jerseyIdx === VINTAGE_JERSEYS.length - 1}
                className="text-ash hover:text-flare disabled:opacity-20 font-mono text-sm"
              >▶</button>
            </div>

            {/* Jersey silhouette */}
            <div className="flex-1 flex items-center justify-center p-4 relative">
              <motion.div
                key={jerseyIdx}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="w-24 h-32 bg-concrete/60 border border-ash/30 rounded relative overflow-hidden flex items-center justify-center grayscale opacity-60"
              >
                <div className="font-bebas text-3xl text-ash/80 text-center leading-none">
                  {jersey.team.substring(0, 3).toUpperCase()}
                </div>
                <div className="absolute bottom-2 font-mono text-[8px] text-ash/50">{jersey.year}</div>
              </motion.div>
            </div>

            <div className="px-3 pb-3 shrink-0">
              <p className="font-grotesk text-[10px] text-ash leading-snug text-center">{jersey.description}</p>
              <div className="mt-2 flex justify-center">
                <div className="px-3 py-1 border border-dashed border-ash/30 rounded font-bebas text-xs text-ash tracking-widest">
                  PRICING TBC
                </div>
              </div>
            </div>
          </div>

          {/* Jersey dots */}
          <div className="flex justify-center gap-1.5 mt-2 shrink-0">
            {VINTAGE_JERSEYS.map((_, i) => (
              <button key={i} onClick={() => setJerseyIdx(i)}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${i === jerseyIdx ? "bg-gold" : "bg-ash/30"}`} />
            ))}
          </div>
        </div>

        {/* Right: Locker shelves */}
        <div className="w-[90px] shrink-0 flex flex-col">
          <div className="font-grotesk text-[9px] text-ash uppercase tracking-widest mb-2">Locker</div>

          {/* Aesthetic items */}
          <div className="border border-ash/20 rounded p-2 mb-2 text-center">
            <div className="font-grotesk text-[9px] text-ash/50 mb-1">BOOTS</div>
            <div className="w-full h-8 bg-concrete/30 rounded flex items-center justify-center">
              <span className="text-ash/20 text-lg">👟</span>
            </div>
          </div>
          <div className="border border-ash/20 rounded p-2 mb-2 text-center">
            <div className="font-grotesk text-[9px] text-ash/50 mb-1">SHIN PAD</div>
            <div className="w-full h-6 bg-concrete/30 rounded flex items-center justify-center">
              <span className="text-ash/20 text-xs">▬</span>
            </div>
          </div>

          {/* Digital pins */}
          <PinShelf
            type="digital"
            label="DIG. PINS"
            color="border-gold/20"
            description="Buy with XP"
          />

          {/* Real pins */}
          <PinShelf
            type="real"
            label="REAL PINS"
            color="border-flare/20"
            description="Partner QR"
          />
        </div>
      </div>

      {/* Acquire CTA */}
      <div className="shrink-0 px-3 pb-2">
        <div className="border border-dashed border-ash/30 rounded flex items-center justify-between px-4 py-2.5 opacity-40">
          <span className="font-bebas text-sm text-ash tracking-widest">ACQUIRE</span>
          <span className="font-mono text-gold text-xs">◆ —</span>
        </div>
      </div>

      {/* Footer Nav */}
      <div className="h-[56px] shrink-0 border-t border-ash/30 flex items-center px-4">
        <button
          onClick={() => setPosition("kitroom")}
          className="font-bebas text-base text-ash hover:text-flare transition-colors tracking-widest"
        >
          ← BACK TO KIT ROOM
        </button>
      </div>
    </div>
  );
}
