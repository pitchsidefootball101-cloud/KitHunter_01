import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../lib/store";
import { ShirtIcon, Trophy, Clock, CheckCircle2, XCircle, AlertCircle, Star } from "lucide-react";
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

const AUTH_KEY = "jg_auth_token";
const getAuthToken = () =>
  typeof window !== "undefined" ? localStorage.getItem(AUTH_KEY) : null;

async function apiFetch(path: string, opts?: RequestInit) {
  const token = getAuthToken();
  return fetch(path, {
    ...opts,
    headers: { "x-auth-token": token ?? "", "Content-Type": "application/json", ...opts?.headers },
  });
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function StatusPill({ status }: { status: LockerClaim["payment_status"] }) {
  const map: Record<string, { label: string; className: string }> = {
    PAID:     { label: "PAID",     className: "bg-forest/20 text-forest border-forest/30" },
    PENDING:  { label: "PENDING",  className: "bg-gold/10 text-gold border-gold/30" },
    FAILED:   { label: "FAILED",   className: "bg-flare/10 text-flare border-flare/30" },
    REFUNDED: { label: "REFUNDED", className: "bg-ash/10 text-ash border-ash/30" },
  };
  const s = map[status] ?? map.PENDING;
  return (
    <span className={`font-mono text-[8px] tracking-widest px-1.5 py-0.5 border rounded ${s.className}`}>
      {s.label}
    </span>
  );
}

function StatusIcon({ status }: { status: LockerClaim["payment_status"] }) {
  if (status === "PAID")     return <CheckCircle2 size={13} className="text-forest" />;
  if (status === "FAILED")   return <XCircle      size={13} className="text-flare" />;
  if (status === "REFUNDED") return <AlertCircle  size={13} className="text-ash" />;
  return                            <Clock        size={13} className="text-gold" />;
}

function KitCard({
  claim,
  hasPrediction,
  onSetPrediction,
  onClearPrediction,
  busy,
}: {
  claim: LockerClaim;
  hasPrediction: boolean;
  onSetPrediction: (id: string) => void;
  onClearPrediction: () => void;
  busy: boolean;
}) {
  const teamName = claim.team ?? "Unknown Team";
  const jerseyType = claim.price >= 2500 ? "AUTHENTIC" : "REPLICA";
  const flagUrl = getFlagUrl({ name: teamName, flag_asset: claim.flag_asset ?? "" }, 40);
  const isPaid = claim.payment_status === "PAID";
  const isMyPick = claim.prediction_active;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col bg-concrete/30 border rounded-lg overflow-hidden transition-colors ${
        isMyPick ? "border-flare/40 bg-flare/5" : "border-ash/20 hover:border-ash/40"
      }`}
    >
      {/* Top row — flag + info + status */}
      <div className="flex items-center gap-3 px-3 py-3">
        <div className="w-10 h-7 rounded overflow-hidden shrink-0 border border-ash/20 bg-ash/10 flex items-center justify-center">
          {flagUrl ? (
            <img src={flagUrl} alt={teamName} className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          ) : (
            <ShirtIcon size={14} className="text-ash/40" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            {isMyPick && <Trophy size={11} className="text-flare shrink-0" />}
            <span className="font-bebas text-sm text-bone tracking-wider leading-tight truncate">
              {teamName.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={`font-mono text-[8px] tracking-widest ${jerseyType === "AUTHENTIC" ? "text-gold" : "text-neon/70"}`}>
              {jerseyType}
            </span>
            {isMyPick && (
              <span className="font-mono text-[8px] tracking-widest text-flare border border-flare/30 px-1 rounded">
                YOUR PICK
              </span>
            )}
          </div>
        </div>

        <div className="shrink-0 flex flex-col items-end gap-1">
          <div className="font-mono text-xs text-bone/80">{formatMoney(claim.price)}</div>
          <div className="flex items-center gap-1">
            <StatusIcon status={claim.payment_status} />
            <StatusPill status={claim.payment_status} />
          </div>
        </div>
      </div>

      {/* Prediction row — only for PAID kits */}
      {isPaid && (
        <div className="border-t border-ash/10 px-3 py-2 flex items-center justify-between">
          {isMyPick ? (
            <>
              <span className="font-grotesk text-[9px] text-flare/70 leading-tight">
                Refund applies if {teamName.split(" ")[0]} wins
              </span>
              <button
                onClick={onClearPrediction}
                disabled={busy}
                className="font-mono text-[9px] text-ash/50 hover:text-ash border border-ash/20 px-2 py-0.5 rounded transition-colors disabled:opacity-40"
              >
                CLEAR
              </button>
            </>
          ) : (
            <>
              <span className="font-grotesk text-[9px] text-ash/50 leading-tight">
                {hasPrediction ? "Change prediction to this kit" : "Pick this team to win — get refunded if correct"}
              </span>
              <button
                onClick={() => onSetPrediction(claim.id)}
                disabled={busy}
                className="flex items-center gap-1 font-mono text-[9px] text-gold/70 hover:text-gold border border-gold/20 hover:border-gold/40 px-2 py-0.5 rounded transition-colors disabled:opacity-40"
              >
                <Star size={9} />
                {hasPrediction ? "CHANGE" : "PICK"}
              </button>
            </>
          )}
        </div>
      )}
    </motion.div>
  );
}

function EmptyState() {
  const { setPosition } = useAppStore();
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4 text-center py-12">
      <div className="w-16 h-16 rounded-full bg-concrete/40 border border-ash/20 flex items-center justify-center">
        <ShirtIcon size={28} className="text-ash/30" strokeWidth={1} />
      </div>
      <div>
        <div className="font-bebas text-xl text-ash tracking-widest leading-tight">YOUR LOCKER IS EMPTY</div>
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
    <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4 text-center py-12">
      <div className="w-16 h-16 rounded-full bg-concrete/40 border border-ash/20 flex items-center justify-center">
        <Trophy size={28} className="text-ash/30" strokeWidth={1} />
      </div>
      <div>
        <div className="font-bebas text-xl text-ash tracking-widest leading-tight">LOG IN TO SEE YOUR KITS</div>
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

// ─── Main component ───────────────────────────────────────────────────────────
export function Locker() {
  const { setPosition } = useAppStore();
  const [claims, setClaims] = useState<LockerClaim[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [predBusy, setPredBusy] = useState(false);
  const [predMsg, setPredMsg] = useState<string | null>(null);

  const authToken = getAuthToken();

  const fetchClaims = useCallback(() => {
    if (!authToken) return;
    setLoading(true);
    setError(null);
    apiFetch("/api/user/my-claims")
      .then((r) => { if (!r.ok) throw new Error("Failed"); return r.json(); })
      .then((data) => setClaims(Array.isArray(data) ? data : []))
      .catch(() => setError("Could not load your kits"))
      .finally(() => setLoading(false));
  }, [authToken]);

  useEffect(() => { fetchClaims(); }, [fetchClaims]);

  const handleSetPrediction = async (claimId: string) => {
    setPredBusy(true);
    setPredMsg(null);
    try {
      const r = await apiFetch("/api/user/prediction", {
        method: "PUT",
        body: JSON.stringify({ claim_id: claimId }),
      });
      if (!r.ok) {
        const j = await r.json();
        setPredMsg(j.error ?? "Failed");
      } else {
        const j = await r.json();
        setPredMsg(`✓ ${j.team} set as your World Cup pick`);
        fetchClaims();
      }
    } catch {
      setPredMsg("Network error");
    } finally {
      setPredBusy(false);
    }
  };

  const handleClearPrediction = async () => {
    setPredBusy(true);
    setPredMsg(null);
    try {
      await apiFetch("/api/user/prediction", { method: "DELETE" });
      setPredMsg("Prediction cleared");
      fetchClaims();
    } catch {
      setPredMsg("Network error");
    } finally {
      setPredBusy(false);
    }
  };

  const totalSpend = claims.reduce((s, c) => s + c.price, 0);
  const paidCount = claims.filter((c) => c.payment_status === "PAID").length;
  const activePrediction = claims.find((c) => c.prediction_active);
  const hasPrediction = !!activePrediction;

  return (
    <div className="w-full h-full flex flex-col bg-void text-bone relative overflow-hidden">
      <HeaderBar />

      {/* Page title */}
      <div className="shrink-0 px-4 pt-2 pb-3 border-b border-ash/20">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-bebas text-xl tracking-widest text-bone leading-tight">LOCKER ROOM</div>
            <div className="font-grotesk text-[9px] text-ash/50 tracking-widest uppercase">Your claimed kits</div>
          </div>
          <img src="/brand/ps-logo-sm.svg" alt="PitchSide"
            className="h-6 opacity-20" style={{ filter: "brightness(0) invert(1)" }} />
        </div>

        {authToken && claims.length > 0 && (
          <div className="flex items-center gap-4 mt-2.5 flex-wrap">
            <div className="flex items-center gap-1.5">
              <ShirtIcon size={11} className="text-ash/50" />
              <span className="font-mono text-[10px] text-ash/60">{claims.length} kit{claims.length !== 1 ? "s" : ""}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={11} className="text-forest/60" />
              <span className="font-mono text-[10px] text-ash/60">{paidCount} paid</span>
            </div>
            {totalSpend > 0 && (
              <div className="font-mono text-[10px] text-gold/70 ml-auto">{formatMoney(totalSpend)} total</div>
            )}
          </div>
        )}

        {/* Active prediction summary */}
        {hasPrediction && activePrediction && (
          <div className="mt-2 flex items-center gap-2 bg-flare/5 border border-flare/20 rounded px-2.5 py-1.5">
            <Trophy size={11} className="text-flare shrink-0" />
            <span className="font-mono text-[9px] text-flare tracking-widest">
              PICK: {activePrediction.team?.toUpperCase()}
            </span>
            <span className="font-grotesk text-[8px] text-ash/50 ml-1">— refund if correct</span>
          </div>
        )}
      </div>

      {/* Prediction feedback toast */}
      <AnimatePresence>
        {predMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onAnimationComplete={() => setTimeout(() => setPredMsg(null), 2500)}
            className="shrink-0 mx-3 mt-2 px-3 py-2 bg-concrete border border-ash/30 rounded text-xs font-mono text-bone"
          >
            {predMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {!authToken ? (
          <LoginPrompt />
        ) : loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="font-mono text-[10px] text-ash/40 tracking-widest animate-pulse">LOADING LOCKER…</div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 px-6 text-center">
            <AlertCircle size={24} className="text-flare/50" />
            <div className="font-grotesk text-ash/60 text-xs">{error}</div>
          </div>
        ) : claims.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="px-3 py-3 flex flex-col gap-2.5">
            {/* Prediction prompt — if no paid prediction set yet */}
            {paidCount > 0 && !hasPrediction && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="border border-gold/20 rounded-lg px-3 py-2.5 bg-gold/5 flex items-start gap-2"
              >
                <Star size={14} className="text-gold shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <div className="font-bebas text-sm text-gold tracking-wider">SET YOUR WORLD CUP PICK</div>
                  <div className="font-grotesk text-[9px] text-ash/60 leading-snug mt-0.5">
                    Pick a winner from your paid kits. If your team wins, your jersey is refunded.
                  </div>
                </div>
              </motion.div>
            )}

            <AnimatePresence>
              {claims.map((claim) => (
                <KitCard
                  key={claim.id}
                  claim={claim}
                  hasPrediction={hasPrediction}
                  onSetPrediction={handleSetPrediction}
                  onClearPrediction={handleClearPrediction}
                  busy={predBusy}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Footer Nav */}
      <div className="h-[56px] shrink-0 border-t border-ash/30 flex items-center px-4">
        <button
          onClick={() => setPosition("kitroom")}
          className="font-bebas text-base text-ash hover:text-bone transition-colors tracking-widest"
        >
          ← BACK TO KIT ROOM
        </button>
      </div>
    </div>
  );
}
