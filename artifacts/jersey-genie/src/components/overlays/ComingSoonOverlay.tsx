import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Info, FileText, Handshake } from "lucide-react";
import { useLocation } from "wouter";
import { useAppStore } from "../../lib/store";

function useCountdown(targetIso: string | null) {
  const calc = () => {
    if (!targetIso) return { d: 0, h: 0, m: 0, s: 0, past: false, noTarget: true };
    const diff = new Date(targetIso).getTime() - Date.now();
    if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0, past: true, noTarget: false };
    const totalSeconds = Math.floor(diff / 1000);
    const d = Math.floor(totalSeconds / 86400);
    const h = Math.floor((totalSeconds % 86400) / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return { d, h, m, s, past: false, noTarget: false };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  }, [targetIso]);
  return time;
}

function Pad(n: number, digits = 2) {
  return String(n).padStart(digits, "0");
}

function CornerBrackets() {
  const size = 22;
  const stroke = "#A8E63C";
  const opacity = 0.7;
  const corner = (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <path d={`M0 ${size} L0 0 L${size} 0`} stroke={stroke} strokeWidth="1.5" strokeOpacity={opacity} />
    </svg>
  );
  return (
    <>
      <div className="absolute top-3 left-3">{corner}</div>
      <div className="absolute top-3 right-3 rotate-90">{corner}</div>
      <div className="absolute bottom-3 right-3 rotate-180">{corner}</div>
      <div className="absolute bottom-3 left-3 -rotate-90">{corner}</div>
    </>
  );
}

function RegMark({ className }: { className: string }) {
  return (
    <div className={`absolute ${className} flex items-center justify-center`}>
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <line x1="5" y1="0" x2="5" y2="10" stroke="#A8E63C" strokeWidth="0.8" strokeOpacity="0.4" />
        <line x1="0" y1="5" x2="10" y2="5" stroke="#A8E63C" strokeWidth="0.8" strokeOpacity="0.4" />
        <circle cx="5" cy="5" r="1.5" stroke="#A8E63C" strokeWidth="0.8" strokeOpacity="0.4" fill="none" />
      </svg>
    </div>
  );
}

export function ComingSoonOverlay() {
  const { setOverlay, spikeEvents } = useAppStore();
  const [, navigate] = useLocation();

  const openingEvent = spikeEvents.find(
    (e) => e.status === "LIVE" || e.status === "UPCOMING"
  );
  const kickoffIso = openingEvent?.kickoff ?? null;

  const countdown = useCountdown(kickoffIso);

  const kickoffLabel = kickoffIso
    ? new Date(kickoffIso).toLocaleString("en-ZA", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Johannesburg",
        timeZoneName: "short",
      })
    : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-40 bg-void flex flex-col overflow-hidden"
      style={{
        background: "radial-gradient(ellipse 120% 80% at 50% 110%, #0D150A 0%, #0A0A0A 55%)",
      }}
    >
      {/* Grain noise overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: 0.04,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "160px 160px",
        }}
      />

      {/* Corner brackets */}
      <CornerBrackets />

      {/* Registration marks */}
      <RegMark className="top-1/2 left-2 -translate-y-1/2" />
      <RegMark className="top-1/2 right-2 -translate-y-1/2" />
      <RegMark className="left-1/2 top-2 -translate-x-1/2" />
      <RegMark className="left-1/2 bottom-2 -translate-x-1/2" />

      {/* Top nav strip */}
      <div className="relative h-[56px] flex items-center justify-between px-5 shrink-0">
        <div className="w-[80px]" />
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/how-it-works")}
            title="How It Works"
            className="w-10 h-10 flex items-center justify-center rounded text-ash/60 hover:text-neon transition-colors"
          >
            <Info size={20} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => navigate("/terms")}
            title="Terms & Conditions"
            className="w-10 h-10 flex items-center justify-center rounded text-ash/60 hover:text-neon transition-colors"
          >
            <FileText size={20} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => navigate("/partners")}
            title="Partners"
            className="w-10 h-10 flex items-center justify-center rounded text-ash/60 hover:text-neon transition-colors"
          >
            <Handshake size={20} strokeWidth={1.5} />
          </button>
        </div>
        <div className="w-[80px] flex justify-end">
          <img src="/brand/ps-wordmark.svg" alt="PitchSide" className="h-3 opacity-30" style={{ filter: "brightness(0) invert(1)" }} />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-8 relative">

        {/* Neon horizontal rule above logo */}
        <div className="w-full max-w-[260px] flex items-center gap-2">
          <div className="flex-1 h-px bg-neon/20" />
          <div className="w-1 h-1 bg-neon/40 rotate-45" />
          <div className="flex-1 h-px bg-neon/20" />
        </div>

        {/* Logo block */}
        <div className="flex flex-col items-center gap-1.5 text-center">
          <div
            className="font-bebas text-[64px] leading-none tracking-[0.1em] text-bone"
            style={{ textShadow: "0 0 40px rgba(201,168,76,0.25), 0 0 80px rgba(201,168,76,0.1)" }}
          >
            KIT HUNTER
          </div>
          <div className="font-grotesk text-[10px] tracking-[0.4em] uppercase text-neon/60">
            by PitchSide Football
          </div>
          <div className="font-mono text-[9px] text-ash/40 tracking-widest mt-1">
            FIFA WORLD CUP 2026
          </div>
        </div>

        {/* Separator with neon accent */}
        <div className="flex items-center gap-3 w-full max-w-[220px]">
          <div className="flex-1 h-px bg-ash/20" />
          <div
            className="font-mono text-neon text-[9px] tracking-widest"
            style={{ textShadow: "0 0 8px rgba(168,230,60,0.8)" }}
          >
            ▶
          </div>
          <div className="flex-1 h-px bg-ash/20" />
        </div>

        {/* Countdown */}
        <div className="flex flex-col items-center gap-3 w-full">
          {countdown.noTarget ? (
            <div className="text-center">
              <div className="font-bebas text-xl text-ash tracking-widest">
                LAUNCH PENDING
              </div>
              <div className="font-grotesk text-ash/40 text-xs mt-1">
                Schedule loading…
              </div>
            </div>
          ) : countdown.past ? (
            <div className="text-center">
              <div
                className="font-bebas text-2xl tracking-widest"
                style={{ color: "#A8E63C", textShadow: "0 0 20px rgba(168,230,60,0.6)" }}
              >
                TOURNAMENT IS LIVE
              </div>
              <div className="font-grotesk text-ash/60 text-xs mt-1">
                Opening match underway
              </div>
            </div>
          ) : (
            <>
              <div className="font-mono text-ash/40 text-[10px] tracking-[0.3em] uppercase">
                opens in
              </div>
              <div className="flex items-start gap-2">
                {countdown.d > 0 && (
                  <>
                    <div className="flex flex-col items-center">
                      <span
                        className="font-bebas text-[52px] leading-none tabular-nums"
                        style={{ color: "#A8E63C", textShadow: "0 0 24px rgba(168,230,60,0.5), 0 0 48px rgba(168,230,60,0.2)" }}
                      >
                        {Pad(countdown.d)}
                      </span>
                      <span className="font-mono text-ash/40 text-[9px] tracking-widest mt-0.5">DAYS</span>
                    </div>
                    <span className="font-bebas text-[40px] text-ash/20 leading-none mt-1">:</span>
                  </>
                )}
                <div className="flex flex-col items-center">
                  <span
                    className="font-bebas text-[52px] leading-none tabular-nums"
                    style={{ color: "#A8E63C", textShadow: "0 0 24px rgba(168,230,60,0.5), 0 0 48px rgba(168,230,60,0.2)" }}
                  >
                    {Pad(countdown.h)}
                  </span>
                  <span className="font-mono text-ash/40 text-[9px] tracking-widest mt-0.5">HRS</span>
                </div>
                <span className="font-bebas text-[40px] text-ash/20 leading-none mt-1">:</span>
                <div className="flex flex-col items-center">
                  <span
                    className="font-bebas text-[52px] leading-none tabular-nums"
                    style={{ color: "#A8E63C", textShadow: "0 0 24px rgba(168,230,60,0.5), 0 0 48px rgba(168,230,60,0.2)" }}
                  >
                    {Pad(countdown.m)}
                  </span>
                  <span className="font-mono text-ash/40 text-[9px] tracking-widest mt-0.5">MIN</span>
                </div>
                <span className="font-bebas text-[40px] text-ash/20 leading-none mt-1">:</span>
                <div className="flex flex-col items-center">
                  <span
                    className="font-bebas text-[52px] leading-none tabular-nums text-bone/70"
                    style={{ textShadow: "0 0 12px rgba(232,228,220,0.15)" }}
                  >
                    {Pad(countdown.s)}
                  </span>
                  <span className="font-mono text-ash/40 text-[9px] tracking-widest mt-0.5">SEC</span>
                </div>
              </div>
              {kickoffLabel && (
                <div className="font-mono text-ash/40 text-[10px] tracking-widest uppercase">
                  {kickoffLabel}
                </div>
              )}
            </>
          )}
        </div>

        {/* CTA block */}
        <div className="flex flex-col items-center gap-3 w-full max-w-[280px]">
          <p className="font-grotesk text-ash/50 text-[11px] text-center leading-relaxed tracking-wide">
            Create your account now.
            <br />
            Be ready when the game opens.
          </p>

          <button
            onClick={() => setOverlay("auth")}
            className="w-full h-12 border text-neon font-bebas text-xl tracking-widest rounded transition-all"
            style={{
              borderColor: "rgba(168,230,60,0.4)",
              background: "rgba(168,230,60,0.04)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(168,230,60,0.7)";
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(168,230,60,0.08)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 20px rgba(168,230,60,0.15)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(168,230,60,0.4)";
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(168,230,60,0.04)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
            }}
          >
            CREATE ACCOUNT
          </button>

          <button
            onClick={() => setOverlay("auth")}
            className="font-bebas text-sm text-ash/40 hover:text-ash tracking-widest transition-colors"
          >
            LOG IN
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="h-[44px] flex items-center justify-center shrink-0 relative">
        <div className="absolute left-5 font-mono text-[9px] text-ash/20 tracking-widest">
          SYS/LAUNCH
        </div>
        <span className="font-mono text-ash/20 text-[9px] tracking-widest uppercase">
          Pitchside Football · World Cup 2026
        </span>
      </div>
    </motion.div>
  );
}
