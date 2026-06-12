import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../lib/store";
import { ShirtIcon, Trophy, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { HeaderBar } from "./HeaderBar";
import { getFlagUrl, formatMoney } from "../lib/utils";

interface LockerClaim {
  id: string;
  participant_id: string;
  price: number;
  payment_status: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  prediction_active: boolean;
  refund_eligible: boolean;
  refund_issued: boolean;
  created_at: string;
  fulfilled: boolean;
  team: string | null;
  flag_asset: string | null;
}

function StatusPill({ status }: { status: LockerClaim["payment_status"] }) {
  const map = {
    PAID: { label: "PAID", className: "bg-forest/20 text-forest border-forest/30" },
    PENDING: { label: "PENDING", className: "bg-gold/10 text-gold border-gold/30" },
    FAILED: { label: "FAILED", className: "bg-flare/10 text-flare border-flare/30" },
    REFUNDED: { label: "REFUNDED", className: "bg-ash/10 text-ash border-ash/30" },
  };
  const { label, className } = map[status] ?? map.PENDING;
  return (
    <span className={`font-mono text-[8px] tracking-widest px-1.5 py-0.5 border rounded ${className}`}>
      {label}
    </span>
  );
}

function StatusIcon({ status }: { status: LockerClaim["payment_status"] }) {
  if (status === "PAID") return <CheckCircle2 size={13} className="text-forest" />;
  if (status === "FAILED") return <XCircle size={13} className="text-flare" />;
  if (status === "REFUNDED") return <AlertCircle size={13} className="text-ash" />;
  return <Clock size={13} className="text-gold" />;
}

function KitCard({ claim }: { claim: LockerClaim }) {
  const teamName = claim.team ?? "Unknown Team";
  const jerseyType = claim.price >= 2500 ? "AUTHENTIC" : "REPLICA";
  const flagUrl = getFlagUrl({ name: teamName, flag_asset: claim.flag_asset ?? "" }, 40);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 bg-concrete/30 border border-ash/20 rounded-lg px-3 py-3 hover:border-ash/40 transition-colors"
    >
      {/* Flag */}
      <div className="w-10 h-7 rounded overflow-hidden shrink-0 border border-ash/20 bg-ash/10 flex items-center justify-center">
        {flagUrl ? (
          <img
            src={flagUrl}
            alt={teamName}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        ) : (
          <ShirtIcon size={14} className="text-ash/40" />
        )}
      </div>

      {/* Team + type */}
      <div className="flex-1 min-w-0">
        <div className="font-bebas text-sm text-bone tracking-wider leading-tight truncate">
          {teamName.toUpperCase()}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className={`font-mono text-[8px] tracking-widest ${jerseyType === "AUTHENTIC" ? "text-gold" : "text-neon/70"}`}>
            {jerseyType}
          </span>
          {claim.prediction_active && (
            <span className="flex items-center gap-0.5 font-mono text-[8px] text-flare tracking-widest">
              <Trophy size={8} />
              PRED
            </span>
          )}
        </div>
      </div>

      {/* Price + status */}
      <div className="shrink-0 flex flex-col items-end gap-1">
        <div className="font-mono text-xs text-bone/80">{formatMoney(claim.price)}</div>
        <div className="flex items-center gap-1">
          <StatusIcon status={claim.payment_status} />
          <StatusPill status={claim.payment_status} />
        </div>
      </div>
    </motion.div>
  );
}

function EmptyState() {
  const { setPosition } = useAppStore();
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4 text-center">
      <div className="w-16 h-16 rounded-full bg-concrete/40 border border-ash/20 flex items-center justify-center">
        <ShirtIcon size={28} className="text-ash/30" strokeWidth={1} />
      </div>
      <div>
        <div className="font-bebas text-xl text-ash tracking-widest leading-tight">
          YOUR LOCKER IS EMPTY
        </div>
        <div className="font-grotesk text-ash/50 text-xs mt-1 leading-snug">
          Spin to claim your first kit and it will appear here
        </div>
      </div>
      <button
        onClick={() => setPosition("kitroom")}
        className="mt-2 px-5 py-2 bg-forest text-bone font-bebas text-sm tracking-widest rounded hover:bg-forest/80 transition-colors"
      >
        GO SPIN →
      </button>
    </div>
  );
}

function LoginPrompt() {
  const { setOverlay } = useAppStore();
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4 text-center">
      <div className="w-16 h-16 rounded-full bg-concrete/40 border border-ash/20 flex items-center justify-center">
        <Trophy size={28} className="text-ash/30" strokeWidth={1} />
      </div>
      <div>
        <div className="font-bebas text-xl text-ash tracking-widest leading-tight">
          LOG IN TO SEE YOUR KITS
        </div>
        <div className="font-grotesk text-ash/50 text-xs mt-1 leading-snug">
          Create an account to save your claimed jerseys and prediction
        </div>
      </div>
      <button
        onClick={() => setOverlay("auth")}
        className="mt-2 px-5 py-2 bg-forest text-bone font-bebas text-sm tracking-widest rounded hover:bg-forest/80 transition-colors"
      >
        LOG IN / REGISTER
      </button>
    </div>
  );
}

export function Locker() {
  const { setPosition, authUser } = useAppStore();
  const [claims, setClaims] = useState<LockerClaim[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authToken = typeof window !== "undefined" ? localStorage.getItem("jg_auth_token") : null;

  useEffect(() => {
    if (!authToken) return;
    setLoading(true);
    setError(null);
    fetch("/api/user/my-claims", {
      headers: { "x-auth-token": authToken },
    })
      .then((r) => {
        if (!r.ok) throw new Error("Failed");
        return r.json();
      })
      .then((data) => {
        setClaims(Array.isArray(data) ? data : []);
      })
      .catch(() => setError("Could not load your kits"))
      .finally(() => setLoading(false));
  }, [authToken]);

  const goKitRoom = () => {
    setPosition("kitroom");
  };

  const totalSpend = claims.reduce((sum, c) => sum + c.price, 0);
  const paidCount = claims.filter((c) => c.payment_status === "PAID").length;
  const hasPrediction = claims.some((c) => c.prediction_active);

  return (
    <div className="w-full h-full flex flex-col bg-void text-bone relative overflow-hidden">
      <HeaderBar />

      {/* Page title */}
      <div className="shrink-0 px-4 pt-2 pb-3 border-b border-ash/20">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-bebas text-xl tracking-widest text-bone leading-tight">
              LOCKER ROOM
            </div>
            <div className="font-grotesk text-[9px] text-ash/50 tracking-widest uppercase">
              Your claimed kits
            </div>
          </div>
          {/* PitchSide mark */}
          <img
            src="/brand/ps-logo-sm.svg"
            alt="PitchSide"
            className="h-6 opacity-20"
            style={{ filter: "brightness(0) invert(1)" }}
          />
        </div>

        {/* Stats bar — only when logged in and has claims */}
        {authToken && claims.length > 0 && (
          <div className="flex items-center gap-4 mt-2.5">
            <div className="flex items-center gap-1.5">
              <ShirtIcon size={11} className="text-ash/50" />
              <span className="font-mono text-[10px] text-ash/60">
                {claims.length} kit{claims.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={11} className="text-forest/60" />
              <span className="font-mono text-[10px] text-ash/60">
                {paidCount} paid
              </span>
            </div>
            {totalSpend > 0 && (
              <div className="font-mono text-[10px] text-gold/70 ml-auto">
                {formatMoney(totalSpend)} total
              </div>
            )}
            {hasPrediction && (
              <div className="flex items-center gap-1 font-mono text-[9px] text-flare/70">
                <Trophy size={9} />
                PRED ACTIVE
              </div>
            )}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {!authToken ? (
          <LoginPrompt />
        ) : loading ? (
          <div className="flex-1 flex items-center justify-center h-full">
            <div className="font-mono text-[10px] text-ash/40 tracking-widest animate-pulse">
              LOADING LOCKER…
            </div>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center h-full gap-3 px-6 text-center">
            <AlertCircle size={24} className="text-flare/50" />
            <div className="font-grotesk text-ash/60 text-xs">{error}</div>
          </div>
        ) : claims.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="px-3 py-3 flex flex-col gap-2.5">
            <AnimatePresence>
              {claims.map((claim) => (
                <KitCard key={claim.id} claim={claim} />
              ))}
            </AnimatePresence>

            {/* Prediction banner */}
            {hasPrediction && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-1 border border-flare/20 rounded-lg px-4 py-3 bg-flare/5 flex items-start gap-2.5"
              >
                <Trophy size={16} className="text-flare shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <div className="font-bebas text-sm text-flare tracking-wider">
                    PREDICTION ACTIVE
                  </div>
                  <div className="font-grotesk text-[9px] text-ash/60 leading-snug mt-0.5">
                    If your team wins the World Cup, your jersey is refunded. We'll notify you.
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* Footer Nav */}
      <div className="h-[56px] shrink-0 border-t border-ash/30 flex items-center px-4">
        <button
          onClick={goKitRoom}
          className="font-bebas text-base text-ash hover:text-bone transition-colors tracking-widest"
        >
          ← BACK TO KIT ROOM
        </button>
      </div>
    </div>
  );
}
