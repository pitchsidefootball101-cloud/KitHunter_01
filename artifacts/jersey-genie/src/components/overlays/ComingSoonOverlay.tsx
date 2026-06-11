import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Info, FileText, Handshake } from "lucide-react";
import { useLocation } from "wouter";
import { useAppStore } from "../../lib/store";

// Opening match kickoff: June 11, 2026 20:00 SAST (UTC+2)
const OPENING_MATCH_UTC = new Date("2026-06-11T18:00:00Z");

function useCountdown(target: Date) {
  const calc = () => {
    const now = Date.now();
    const diff = target.getTime() - now;
    if (diff <= 0) return { h: 0, m: 0, s: 0, past: true };
    const totalSeconds = Math.floor(diff / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return { h, m, s, past: false };
  };

  const [time, setTime] = useState(calc);

  useEffect(() => {
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  }, []);

  return time;
}

function CountdownBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="font-bebas text-5xl text-gold leading-none tabular-nums">
        {String(value).padStart(2, "0")}
      </span>
      <span className="font-grotesk text-ash text-[10px] uppercase tracking-widest mt-0.5">
        {label}
      </span>
    </div>
  );
}

export function ComingSoonOverlay() {
  const { setOverlay } = useAppStore();
  const [, navigate] = useLocation();
  const countdown = useCountdown(OPENING_MATCH_UTC);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-40 bg-void flex flex-col"
    >
      {/* Top nav strip */}
      <div className="h-[56px] flex items-center justify-between px-4 shrink-0 border-b border-ash/20">
        {/* Spacer */}
        <div className="w-[72px]" />

        {/* Nav icons — slightly larger than header (20px vs 16px) */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/how-it-works")}
            title="How It Works"
            className="w-10 h-10 flex items-center justify-center rounded text-ash hover:text-flare transition-colors"
          >
            <Info size={20} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => navigate("/terms")}
            title="Terms & Conditions"
            className="w-10 h-10 flex items-center justify-center rounded text-ash hover:text-flare transition-colors"
          >
            <FileText size={20} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => navigate("/partners")}
            title="Partners"
            className="w-10 h-10 flex items-center justify-center rounded text-ash hover:text-flare transition-colors"
          >
            <Handshake size={20} strokeWidth={1.5} />
          </button>
        </div>

        {/* Spacer */}
        <div className="w-[72px]" />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-10">

        {/* Logo */}
        <div className="flex flex-col items-center gap-1">
          <div className="font-bebas text-6xl text-bone tracking-[0.15em] leading-none">
            KIT HUNTER
          </div>
          <div className="font-grotesk text-ash/60 text-xs tracking-[0.3em] uppercase">
            by PitchSide Football
          </div>
        </div>

        {/* Divider */}
        <div className="w-full max-w-[240px] h-px bg-ash/20" />

        {/* Countdown */}
        <div className="flex flex-col items-center gap-4">
          {countdown.past ? (
            <div className="text-center">
              <div className="font-bebas text-2xl text-flare tracking-widest animate-pulse">
                THE TOURNAMENT IS LIVE
              </div>
              <div className="font-grotesk text-ash text-xs mt-1">
                Opening match is underway
              </div>
            </div>
          ) : (
            <>
              <div className="font-grotesk text-ash/60 text-[11px] uppercase tracking-[0.25em]">
                Opening match in
              </div>
              <div className="flex items-start gap-4">
                <CountdownBlock value={countdown.h} label="hrs" />
                <span className="font-bebas text-4xl text-ash/40 leading-none mt-1">:</span>
                <CountdownBlock value={countdown.m} label="min" />
                <span className="font-bebas text-4xl text-ash/40 leading-none mt-1">:</span>
                <CountdownBlock value={countdown.s} label="sec" />
              </div>
              <div className="font-grotesk text-ash/40 text-[10px] tracking-wider">
                JUNE 11 · 20:00 SAST
              </div>
            </>
          )}
        </div>

        {/* Divider */}
        <div className="w-full max-w-[240px] h-px bg-ash/20" />

        {/* CTA block */}
        <div className="flex flex-col items-center gap-4 w-full max-w-sm">
          <p className="font-grotesk text-bone/60 text-sm text-center leading-relaxed">
            The game opens with the tournament.{"\n"}Create your account now to be ready.
          </p>

          <button
            onClick={() => setOverlay("auth")}
            className="w-full h-12 bg-forest border border-flare/30 text-flare font-bebas text-xl tracking-widest rounded hover:bg-forest/80 transition-colors"
          >
            CREATE ACCOUNT
          </button>

          <button
            onClick={() => setOverlay("auth")}
            className="font-bebas text-base text-ash hover:text-bone tracking-widest transition-colors"
          >
            LOG IN
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="h-[44px] flex items-center justify-center shrink-0">
        <span className="font-grotesk text-ash/30 text-[10px] tracking-wider uppercase">
          FIFA World Cup 2026
        </span>
      </div>
    </motion.div>
  );
}
