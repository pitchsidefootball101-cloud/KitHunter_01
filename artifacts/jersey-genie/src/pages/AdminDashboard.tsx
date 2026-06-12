import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { LaunchPad } from "./LaunchPadAdmin";
import {
  useGetAdminStatus,
  useGetWeights,
  useUpdateWeight,
  useGetXpConfig,
  useUpdateXpConfig,
  useIssueXpCorrection,
  useGetSpikeEvents,
  useCreateSpikeEvent,
  useUpdateSpikeEvent,
  useDeleteSpikeEvent,
  useTransitionPhase,
  useGetLogs,
  useGetParticipants,
  useLookupUser,
  useGetUserClaims,
  useGetUserXp,
} from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { getFlagUrl } from "../lib/utils";

// ─── Auth Gate ─────────────────────────────────────────────────────────────────
function useAdminAuth() {
  const [, navigate] = useLocation();
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const key = params.get("key");
    const adminKey = import.meta.env.VITE_ADMIN_KEY;
    if (!key || key !== adminKey) {
      navigate("/");
    } else {
      setAuthed(true);
    }
  }, [navigate]);

  return authed;
}

// ─── Shared components ────────────────────────────────────────────────────────
function Module({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-ash/30 rounded-lg mb-6 overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-4 py-3 bg-concrete/40 hover:bg-concrete/60 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <span className="font-bebas text-lg text-gold tracking-widest">{title}</span>
        <span className="text-ash font-mono text-xs">{open ? "▲" : "▼"}</span>
      </button>
      {open && <div className="p-4">{children}</div>}
    </div>
  );
}

function Badge({ severity }: { severity: string }) {
  const colors: Record<string, string> = {
    INFO: "bg-ash/40 text-bone",
    WARN: "bg-yellow-800/60 text-yellow-200",
    ERROR: "bg-red-900/60 text-red-200",
    CRITICAL: "bg-red-900 text-red-100 font-bold",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono shrink-0 ${colors[severity] ?? colors.INFO}`}>
      {severity}
    </span>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-concrete/40 border border-ash/20 rounded p-3">
      <div className="font-grotesk text-ash text-xs uppercase tracking-wider mb-1">{label}</div>
      <div className="font-bebas text-2xl text-flare tracking-wide">{String(value)}</div>
    </div>
  );
}

// ─── Module 0: API Connections ────────────────────────────────────────────────
type ConnStatus = { status: "CONNECTED" | "MISSING_KEY"; missing?: string[]; type?: string };
type ApiConnections = {
  database: ConnStatus;
  api_football: ConnStatus;
  google_sheets: ConnStatus;
  peach_payments: ConnStatus;
  yoco: ConnStatus;
  stripe: ConnStatus;
  payfast: ConnStatus;
};

function ConnRow({ label, conn }: { label: string; conn: ConnStatus }) {
  const ok = conn.status === "CONNECTED";
  return (
    <div className="flex items-start justify-between py-2 border-b border-ash/15 last:border-0 gap-3">
      <span className="font-grotesk text-xs text-bone min-w-[130px]">{label}</span>
      <div className="flex-1 flex flex-col items-end gap-1">
        <span className={`font-mono text-[11px] px-2 py-0.5 rounded ${ok ? "bg-green-900/50 text-green-300" : "bg-red-900/30 text-red-400"}`}>
          {ok ? "● CONNECTED" : "○ MISSING KEY"}
        </span>
        {conn.missing && (
          <div className="text-right">
            {conn.missing.map((k) => (
              <span key={k} className="block font-mono text-[9px] text-ash/60">{k}</span>
            ))}
          </div>
        )}
        {conn.type && <span className="font-mono text-[9px] text-ash/60">{conn.type}</span>}
      </div>
    </div>
  );
}

function ApiConnectionsModule() {
  const [data, setData] = useState<ApiConnections | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/api-connections")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => setData(null));
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const r = await fetch("/api/admin/sync/api-football", { method: "POST" });
      const d = await r.json();
      if (d.status === "MISSING_KEY") {
        setSyncResult("Set API_FOOTBALL_KEY to enable sync");
      } else if (d.status === "OK") {
        setSyncResult(`✓ ${d.upserted} teams synced`);
      } else {
        setSyncResult(d.message || "Sync failed");
      }
    } catch {
      setSyncResult("Network error");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Module title="0 — API CONNECTIONS">
      {!data ? (
        <p className="font-mono text-xs text-ash animate-pulse">Checking connections…</p>
      ) : (
        <div className="mb-4">
          <ConnRow label="Database" conn={data.database} />
          <ConnRow label="API-Football" conn={data.api_football} />
          <ConnRow label="Google Sheets" conn={data.google_sheets} />
          <ConnRow label="Peach Payments" conn={data.peach_payments} />
          <ConnRow label="Yoco" conn={data.yoco} />
          <ConnRow label="Stripe" conn={data.stripe} />
          <ConnRow label="PayFast" conn={data.payfast} />
        </div>
      )}
      <div className="flex items-center gap-3 mt-3">
        <button
          onClick={handleSync}
          disabled={syncing}
          className="px-4 py-1.5 bg-forest border border-flare/20 text-flare font-bebas tracking-widest text-sm rounded disabled:opacity-50 transition-opacity"
        >
          {syncing ? "SYNCING…" : "SYNC API-FOOTBALL"}
        </button>
        {syncResult && <span className="font-mono text-xs text-ash">{syncResult}</span>}
      </div>
    </Module>
  );
}

// ─── Module 1: System Status ──────────────────────────────────────────────────
function SystemStatus() {
  const { data: status } = useGetAdminStatus({ query: { refetchInterval: 10000 } as any });
  const hasCreds = Boolean(import.meta.env.VITE_ADMIN_KEY);

  return (
    <Module title="1 — SYSTEM STATUS">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
        <Stat label="Tournament Phase" value={status?.tournament_state?.current_phase ?? "—"} />
        <Stat label="Total Spins" value={status?.total_spins ?? 0} />
        <Stat label="Total Claims" value={status?.total_claims ?? 0} />
        <Stat label="Pending Claims" value={status?.pending_claims ?? 0} />
        <Stat label="Paid Claims" value={status?.paid_claims ?? 0} />
        <Stat label="Fulfilled" value={status?.fulfilled_claims ?? 0} />
      </div>
      <div className="flex items-center gap-3 text-sm font-grotesk">
        <span className="text-ash">Environment:</span>
        <span className={`px-2 py-0.5 rounded text-xs ${hasCreds ? "bg-green-900/50 text-green-300" : "bg-red-900/50 text-red-300"}`}>
          {hasCreds ? "CONNECTED" : "NOT CONNECTED"}
        </span>
        <span className="text-ash">Database:</span>
        <span className={`px-2 py-0.5 rounded text-xs ${status ? "bg-green-900/50 text-green-300" : "bg-yellow-900/50 text-yellow-300"}`}>
          {status ? "LIVE" : "CHECKING…"}
        </span>
      </div>
      {status?.payment_portal_status && (
        <div className="mt-2 text-xs font-mono text-ash">
          Payment portal: {status.payment_portal_status}
        </div>
      )}
    </Module>
  );
}

// ─── Module 2: Weight Control ─────────────────────────────────────────────────
function WeightControl() {
  const { data: weights, refetch } = useGetWeights({ query: {} as any });
  const updateWeight = useUpdateWeight();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ baseline_weight: 1.0, current_multiplier: 1.0 });
  const [preview, setPreview] = useState<Record<string, number> | null>(null);

  const openEdit = (p: any) => {
    setEditing(p.participant_id);
    setForm({ baseline_weight: p.baseline_weight, current_multiplier: p.current_multiplier });
    setPreview(null);
  };

  const calcPreview = () => {
    if (!weights) return;
    const total = weights.reduce((sum: number, p: any) => {
      const w = editing === p.participant_id
        ? form.baseline_weight * form.current_multiplier
        : p.baseline_weight * p.current_multiplier;
      return sum + w;
    }, 0);
    const dist: Record<string, number> = {};
    weights.forEach((p: any) => {
      const w = editing === p.participant_id
        ? form.baseline_weight * form.current_multiplier
        : p.baseline_weight * p.current_multiplier;
      dist[p.name] = Math.round((w / total) * 1000) / 10;
    });
    setPreview(dist);
  };

  const save = async () => {
    if (!editing) return;
    await updateWeight.mutateAsync({ participantId: editing, data: form });
    setEditing(null);
    refetch();
  };

  return (
    <Module title="2 — WEIGHT CONTROL">
      <div className="overflow-x-auto">
        <table className="w-full text-xs font-grotesk">
          <thead>
            <tr className="border-b border-ash/30 text-ash">
              <th className="text-left py-2 pr-3">TEAM</th>
              <th className="py-2 pr-3">BAND</th>
              <th className="py-2 pr-3">BASE WT</th>
              <th className="py-2 pr-3">MULT</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {(weights ?? []).map((p: any) => (
              <tr key={p.participant_id} className="border-b border-ash/10">
                <td className="py-2 pr-3 text-bone">{p.name}</td>
                <td className="py-2 pr-3 text-center text-ash">{p.band}</td>
                <td className="py-2 pr-3 text-center text-gold">{p.baseline_weight}</td>
                <td className="py-2 pr-3 text-center text-flare">{p.current_multiplier}×</td>
                <td className="py-2">
                  <button onClick={() => openEdit(p)} className="text-ash hover:text-gold text-[10px] font-mono border border-ash/30 px-2 py-0.5 rounded">
                    EDIT
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="mt-4 border border-gold/30 rounded p-4 bg-gold/5">
          <div className="font-bebas text-gold mb-3">EDITING: {weights?.find((p: any) => p.participant_id === editing)?.name}</div>
          <div className="grid grid-cols-2 gap-4 mb-3">
            <div>
              <label className="font-grotesk text-ash text-xs block mb-1">BASE WEIGHT</label>
              <input type="range" min={0.1} max={3.0} step={0.1} value={form.baseline_weight}
                onChange={e => setForm(f => ({ ...f, baseline_weight: parseFloat(e.target.value) }))}
                className="w-full accent-gold" />
              <input type="number" min={0.1} max={3.0} step={0.1} value={form.baseline_weight}
                onChange={e => setForm(f => ({ ...f, baseline_weight: parseFloat(e.target.value) }))}
                className="mt-1 w-full bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono" />
            </div>
            <div>
              <label className="font-grotesk text-ash text-xs block mb-1">MULTIPLIER</label>
              <input type="range" min={0.1} max={3.0} step={0.1} value={form.current_multiplier}
                onChange={e => setForm(f => ({ ...f, current_multiplier: parseFloat(e.target.value) }))}
                className="w-full accent-gold" />
              <input type="number" min={0.1} max={3.0} step={0.1} value={form.current_multiplier}
                onChange={e => setForm(f => ({ ...f, current_multiplier: parseFloat(e.target.value) }))}
                className="mt-1 w-full bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono" />
            </div>
          </div>
          {preview && (
            <div className="mb-3 bg-void border border-ash/20 rounded p-3">
              <div className="font-grotesk text-ash text-xs mb-2">DISTRIBUTION PREVIEW (top 10)</div>
              {Object.entries(preview).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([name, pct]) => (
                <div key={name} className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-ash">{name}</span>
                  <span className="text-gold">{pct}%</span>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <button onClick={calcPreview} className="px-3 py-1.5 bg-concrete border border-ash/30 rounded text-xs font-bebas text-bone tracking-wider">PREVIEW DIST</button>
            <button onClick={save} className="px-3 py-1.5 bg-forest border border-flare/20 rounded text-xs font-bebas text-flare tracking-wider">SAVE</button>
            <button onClick={() => setEditing(null)} className="px-3 py-1.5 border border-ash/30 rounded text-xs font-bebas text-ash tracking-wider">CANCEL</button>
          </div>
        </div>
      )}
    </Module>
  );
}

// ─── Module 3: XP Configuration ───────────────────────────────────────────────
function XpConfig() {
  const { data: config, refetch } = useGetXpConfig({ query: {} as any });
  const updateConfig = useUpdateXpConfig();
  const issueCorrection = useIssueXpCorrection();

  const [xpPerSpin, setXpPerSpin] = useState(100);
  const [corrScope, setCorrScope] = useState<"ALL" | "USER">("ALL");
  const [corrEmail, setCorrEmail] = useState("");
  const [corrMult, setCorrMult] = useState(1.0);
  const [corrNote, setCorrNote] = useState("");
  const [corrMsg, setCorrMsg] = useState("");

  useEffect(() => {
    if (config?.xp_per_spin) setXpPerSpin(config.xp_per_spin);
  }, [config]);

  const saveXp = async () => {
    await updateConfig.mutateAsync({ data: { xp_per_spin: xpPerSpin } });
    refetch();
  };

  const applyCorrection = async () => {
    const result = await issueCorrection.mutateAsync({
      data: { scope: corrScope as any, user_id: corrScope === "USER" ? corrEmail : undefined, multiplier: corrMult, note: corrNote }
    });
    setCorrMsg(`Applied to ${(result as any).affected_users ?? "?"} users.`);
  };

  return (
    <Module title="3 — XP CONFIGURATION">
      <div className="mb-6">
        <label className="font-grotesk text-ash text-xs block mb-1">XP PER SPIN (current: {config?.xp_per_spin ?? "—"})</label>
        <input type="range" min={0} max={500} step={10} value={xpPerSpin}
          onChange={e => setXpPerSpin(parseInt(e.target.value))}
          className="w-full accent-gold mb-1" />
        <div className="flex items-center gap-3">
          <input type="number" value={xpPerSpin} onChange={e => setXpPerSpin(parseInt(e.target.value))}
            className="w-24 bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono" />
          <button onClick={saveXp} className="px-3 py-1.5 bg-forest border border-flare/20 rounded text-xs font-bebas text-flare tracking-wider">SAVE</button>
        </div>
      </div>
      <div className="mb-6">
        <div className="font-grotesk text-ash text-xs mb-1">CONVERSION RATE</div>
        <input type="text" disabled value="To be set post-launch"
          className="w-full bg-void/50 border border-ash/20 rounded px-2 py-1 text-ash/50 text-xs font-mono cursor-not-allowed" />
      </div>
      <div className="border-t border-ash/20 pt-4">
        <div className="font-bebas text-bone tracking-wider mb-3">BULK CORRECTION</div>
        <div className="space-y-3">
          <div>
            <label className="font-grotesk text-ash text-xs block mb-1">SCOPE</label>
            <select value={corrScope} onChange={e => setCorrScope(e.target.value as any)}
              className="bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono">
              <option value="ALL">ALL USERS</option>
              <option value="USER">SINGLE USER</option>
            </select>
          </div>
          {corrScope === "USER" && (
            <div>
              <label className="font-grotesk text-ash text-xs block mb-1">USER EMAIL / ID</label>
              <input type="text" value={corrEmail} onChange={e => setCorrEmail(e.target.value)}
                className="w-full bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono" />
            </div>
          )}
          <div>
            <label className="font-grotesk text-ash text-xs block mb-1">MULTIPLIER</label>
            <input type="number" min={0} step={0.1} value={corrMult} onChange={e => setCorrMult(parseFloat(e.target.value))}
              className="w-32 bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono" />
          </div>
          <div>
            <label className="font-grotesk text-ash text-xs block mb-1">NOTE</label>
            <input type="text" value={corrNote} onChange={e => setCorrNote(e.target.value)}
              className="w-full bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono" />
          </div>
          <button onClick={applyCorrection} className="px-3 py-1.5 bg-forest border border-flare/20 rounded text-xs font-bebas text-flare tracking-wider">APPLY</button>
          {corrMsg && <p className="text-green-400 text-xs font-mono">{corrMsg}</p>}
        </div>
      </div>
    </Module>
  );
}

// ─── Module 4: Order Management ───────────────────────────────────────────────
function OrderManagement() {
  const { data: status } = useGetAdminStatus({ query: {} as any });
  const refunds = status?.pending_claims ?? 0;

  const exportCsv = () => {
    const rows = [["Order ID", "Team", "Status", "Amount"]];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders-${Date.now()}.csv`;
    a.click();
  };

  return (
    <Module title="4 — ORDER MANAGEMENT">
      <div className="grid grid-cols-3 gap-3 mb-4">
        <Stat label="Pending" value={status?.pending_claims ?? 0} />
        <Stat label="Paid" value={status?.paid_claims ?? 0} />
        <Stat label="Fulfilled" value={status?.fulfilled_claims ?? 0} />
      </div>
      <div className="overflow-x-auto mb-3">
        <table className="w-full text-xs font-grotesk">
          <thead>
            <tr className="border-b border-ash/30 text-ash text-left">
              <th className="py-2 pr-3">ORDER ID</th>
              <th className="py-2 pr-3">TEAM</th>
              <th className="py-2 pr-3">PRICE</th>
              <th className="py-2 pr-3">STATUS</th>
              <th className="py-2">TIME</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={5} className="py-4 text-center text-ash/50 text-xs">
                No orders yet — data populates on first PAID claim
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <button onClick={exportCsv} className="px-3 py-1.5 border border-ash/30 rounded text-xs font-bebas text-ash tracking-wider hover:text-bone transition-colors">
        EXPORT CSV
      </button>
    </Module>
  );
}

// ─── Module 5: Phase Management ───────────────────────────────────────────────
const PHASES = ["PRE_TOURNAMENT","GROUP_STAGE","ROUND_OF_32","ROUND_OF_16","QUARTER_FINALS","SEMI_FINALS","THIRD_PLACE","FINAL","CONCLUDED"];

function PhaseManagement() {
  const { data: status, refetch: refetchStatus } = useGetAdminStatus({ query: {} as any });
  const { data: participants } = useGetParticipants({ query: {} as any });
  const { data: spikeEvents, refetch: refetchSpikes } = useGetSpikeEvents({ query: {} as any });
  const transitionPhase = useTransitionPhase();
  const createSpike = useCreateSpikeEvent();
  const updateSpike = useUpdateSpikeEvent();
  const deleteSpike = useDeleteSpikeEvent();

  const [newPhase, setNewPhase] = useState("ROUND_OF_32");
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const [phaseMsg, setPhaseMsg] = useState("");

  const [spikeForm, setSpikeForm] = useState({ team_a: "", team_b: "", kickoff: "", narrative: "", display_from: "", display_until: "" });
  const [spikeMsg, setSpikeMsg] = useState("");

  const execTransition = async () => {
    await transitionPhase.mutateAsync({ data: { new_phase: newPhase as any, eliminated_participant_ids: eliminated, confirmed: true } });
    setPhaseMsg(`Transitioned to ${newPhase}`);
    setConfirmed(false);
    refetchStatus();
  };

  const createSpikeEvt = async () => {
    await createSpike.mutateAsync({
      data: {
        team_a: spikeForm.team_a, team_b: spikeForm.team_b,
        kickoff: spikeForm.kickoff, narrative: spikeForm.narrative,
        display_from: spikeForm.display_from, display_until: spikeForm.display_until,
      } as any
    });
    setSpikeMsg("Spike event created");
    refetchSpikes();
    setSpikeForm({ team_a: "", team_b: "", kickoff: "", narrative: "", display_from: "", display_until: "" });
  };

  return (
    <Module title="5 — PHASE MANAGEMENT">
      <div className="mb-2 font-grotesk text-xs text-ash">
        Current phase: <span className="text-gold font-bebas">{status?.tournament_state?.current_phase ?? "—"}</span>
      </div>

      <div className="border border-ash/20 rounded p-4 mb-6 space-y-3">
        <div className="font-bebas text-bone tracking-wider">PHASE TRANSITION</div>
        <div>
          <label className="font-grotesk text-ash text-xs block mb-1">NEW PHASE</label>
          <select value={newPhase} onChange={e => setNewPhase(e.target.value)}
            className="bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono">
            {PHASES.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="font-grotesk text-ash text-xs block mb-1">ELIMINATED TEAMS (select multiple)</label>
          <select multiple value={eliminated} onChange={e => setEliminated(Array.from(e.target.selectedOptions, o => o.value))}
            className="bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono w-full h-28">
            {(participants ?? []).filter((p: any) => p.status === "ACTIVE").map((p: any) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="confirmTransition" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="accent-gold" />
          <label htmlFor="confirmTransition" className="font-grotesk text-bone text-xs">I confirm this phase transition is correct</label>
        </div>
        <button onClick={execTransition} disabled={!confirmed}
          className={`px-3 py-1.5 rounded text-xs font-bebas tracking-wider transition-colors ${confirmed ? "bg-forest border border-flare/20 text-flare" : "bg-ash/20 border border-ash/10 text-ash/40 cursor-not-allowed"}`}>
          EXECUTE TRANSITION
        </button>
        {phaseMsg && <p className="text-green-400 text-xs font-mono">{phaseMsg}</p>}
      </div>

      <div className="border border-ash/20 rounded p-4 space-y-3">
        <div className="font-bebas text-bone tracking-wider">SPIKE EVENTS</div>
        {(spikeEvents ?? []).map((e: any) => (
          <div key={e.id} className="flex items-center justify-between border border-ash/20 rounded p-2 text-xs font-grotesk">
            <span className="text-ash">{e.team_a} v {e.team_b}</span>
            <span className="text-gold font-mono">{e.status}</span>
            <button onClick={async () => { await deleteSpike.mutateAsync({ eventId: e.id }); refetchSpikes(); }}
              className="text-red-400 hover:text-red-300 font-mono text-[10px] border border-red-900/30 px-1.5 py-0.5 rounded">DEL</button>
          </div>
        ))}
        <div className="font-bebas text-bone/60 tracking-wider text-xs mt-2">CREATE NEW SPIKE EVENT</div>
        {(["team_a","team_b","kickoff","display_from","display_until"] as const).map(field => (
          <div key={field}>
            <label className="font-grotesk text-ash text-[10px] block mb-0.5">{field.replace(/_/g," ").toUpperCase()}</label>
            <input type={field.includes("at") || field.includes("from") || field.includes("until") || field === "kickoff" ? "datetime-local" : "text"}
              value={(spikeForm as any)[field]} onChange={e => setSpikeForm(f => ({ ...f, [field]: e.target.value }))}
              className="w-full bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono" />
          </div>
        ))}
        <div>
          <label className="font-grotesk text-ash text-[10px] block mb-0.5">NARRATIVE</label>
          <textarea value={spikeForm.narrative} onChange={e => setSpikeForm(f => ({ ...f, narrative: e.target.value }))} rows={2}
            className="w-full bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono" />
        </div>
        <button onClick={createSpikeEvt} className="px-3 py-1.5 bg-forest border border-flare/20 rounded text-xs font-bebas text-flare tracking-wider">CREATE</button>
        {spikeMsg && <p className="text-green-400 text-xs font-mono">{spikeMsg}</p>}
      </div>
    </Module>
  );
}

// ─── Module 5B: Participants Panel ────────────────────────────────────────────
const BAND_LABELS: Record<number, { label: string; color: string }> = {
  1: { label: "BAND 1", color: "text-flare border-flare/40 bg-flare/10" },
  2: { label: "BAND 2", color: "text-gold border-gold/40 bg-gold/10" },
  3: { label: "BAND 3", color: "text-neon border-neon/30 bg-neon/5" },
  4: { label: "BAND 4", color: "text-ash border-ash/30 bg-ash/10" },
};

function ParticipantsPanel() {
  const { data: weights, refetch } = useGetWeights({ query: {} as any });
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "ELIMINATED">("ALL");
  const [bandFilter, setBandFilter] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const participants = (weights ?? []) as Array<{
    participant_id: string;
    name: string;
    baseline_weight: number;
    current_multiplier: number;
    band: number;
    status: "ACTIVE" | "ELIMINATED";
  }>;

  const filtered = participants.filter((p) => {
    if (filter !== "ALL" && p.status !== filter) return false;
    if (bandFilter !== null && p.band !== bandFilter) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const activeCount = participants.filter((p) => p.status === "ACTIVE").length;
  const eliminatedCount = participants.filter((p) => p.status === "ELIMINATED").length;
  const byBand = [1, 2, 3, 4].map((b) => ({
    band: b,
    total: participants.filter((p) => p.band === b).length,
    active: participants.filter((p) => p.band === b && p.status === "ACTIVE").length,
  }));

  return (
    <Module title="5B — PARTICIPANTS">
      {/* Summary row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        <div className="bg-concrete/40 border border-neon/20 rounded p-2">
          <div className="font-grotesk text-ash text-[10px] uppercase tracking-wider">Active</div>
          <div className="font-bebas text-xl text-neon tracking-wide">{activeCount}</div>
        </div>
        <div className="bg-concrete/40 border border-ash/20 rounded p-2">
          <div className="font-grotesk text-ash text-[10px] uppercase tracking-wider">Eliminated</div>
          <div className="font-bebas text-xl text-flare/70 tracking-wide">{eliminatedCount}</div>
        </div>
        {byBand.slice(0, 2).map((b) => (
          <div key={b.band} className="bg-concrete/40 border border-ash/20 rounded p-2">
            <div className="font-grotesk text-ash text-[10px] uppercase tracking-wider">{BAND_LABELS[b.band]?.label}</div>
            <div className="font-bebas text-xl text-gold tracking-wide">{b.active}<span className="text-ash text-sm">/{b.total}</span></div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search team…"
          className="flex-1 min-w-[120px] bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono placeholder:text-ash/30"
        />
        <div className="flex gap-1">
          {(["ALL", "ACTIVE", "ELIMINATED"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`font-mono text-[9px] px-2 py-1 rounded border tracking-widest transition-colors ${
                filter === s ? "border-gold/50 text-gold bg-gold/10" : "border-ash/20 text-ash hover:text-bone"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          {[null, 1, 2, 3, 4].map((b) => (
            <button
              key={b ?? "all"}
              onClick={() => setBandFilter(b)}
              className={`font-mono text-[9px] px-2 py-1 rounded border tracking-widest transition-colors ${
                bandFilter === b
                  ? "border-flare/40 text-flare bg-flare/10"
                  : "border-ash/20 text-ash hover:text-bone"
              }`}
            >
              {b === null ? "ALL" : `B${b}`}
            </button>
          ))}
        </div>
        <button
          onClick={() => refetch()}
          className="font-mono text-[9px] px-2 py-1 rounded border border-ash/20 text-ash hover:text-bone tracking-widest"
        >
          ↻
        </button>
      </div>

      {/* Table */}
      {participants.length === 0 ? (
        <div className="text-center py-8 font-mono text-xs text-ash/40">
          No participants. Run API-Football sync to seed teams.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs font-grotesk">
            <thead>
              <tr className="border-b border-ash/30 text-ash text-[10px]">
                <th className="text-left py-2 pr-3 w-8"></th>
                <th className="text-left py-2 pr-3">TEAM</th>
                <th className="py-2 pr-3 text-center">BAND</th>
                <th className="py-2 pr-3 text-center">STATUS</th>
                <th className="py-2 pr-3 text-center">BASE WT</th>
                <th className="py-2 text-center">MULT</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const flagUrl = getFlagUrl({ name: p.name, flag_asset: "" }, 40);
                const band = BAND_LABELS[p.band] ?? BAND_LABELS[4];
                const isElim = p.status === "ELIMINATED";
                return (
                  <tr
                    key={p.participant_id}
                    className={`border-b border-ash/10 ${isElim ? "opacity-40" : ""}`}
                  >
                    <td className="py-1.5 pr-2">
                      <div className="w-7 h-5 rounded overflow-hidden bg-ash/10 flex items-center justify-center">
                        {flagUrl ? (
                          <img src={flagUrl} alt={p.name} className="w-full h-full object-cover"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                        ) : (
                          <span className="text-ash/30 text-[8px]">?</span>
                        )}
                      </div>
                    </td>
                    <td className="py-1.5 pr-3 text-bone">{p.name}</td>
                    <td className="py-1.5 pr-3 text-center">
                      <span className={`font-mono text-[8px] border px-1.5 py-0.5 rounded tracking-widest ${band.color}`}>
                        {band.label}
                      </span>
                    </td>
                    <td className="py-1.5 pr-3 text-center">
                      <span className={`font-mono text-[8px] tracking-widest ${isElim ? "text-flare/60" : "text-neon"}`}>
                        {isElim ? "OUT" : "IN"}
                      </span>
                    </td>
                    <td className="py-1.5 pr-3 text-center text-gold font-mono">{p.baseline_weight}</td>
                    <td className="py-1.5 text-center text-flare font-mono">{p.current_multiplier}×</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="mt-2 font-mono text-[9px] text-ash/40">
            Showing {filtered.length} of {participants.length} teams
          </div>
        </div>
      )}
    </Module>
  );
}

// ─── Module 6: User Tracking ──────────────────────────────────────────────────
function UserTracking() {
  const [email, setEmail] = useState("");
  const [searchEmail, setSearchEmail] = useState<string | undefined>(undefined);
  const [searchUserId, setSearchUserId] = useState<string | undefined>(undefined);

  const { data: userData, isError: userError, isFetching: userFetching } = useLookupUser(
    { email: searchEmail ?? "" },
    { query: { enabled: !!searchEmail } as any }
  );

  const userId = (userData as any)?.id ?? searchUserId;

  const { data: claims } = useGetUserClaims(
    userId as string,
    { query: { enabled: !!userId } as any }
  );

  const { data: xpData } = useGetUserXp(
    userId as string,
    { query: { enabled: !!userId } as any }
  );

  const triggerSearch = () => {
    setSearchEmail(email.trim() || undefined);
  };

  return (
    <Module title="6 — USER TRACKING">
      <div className="flex gap-2 mb-4">
        <input type="text" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)}
          onKeyDown={e => e.key === "Enter" && triggerSearch()}
          className="flex-1 bg-void border border-ash/30 rounded px-3 py-1.5 text-bone text-xs font-mono" />
        <button onClick={triggerSearch} className="px-3 py-1.5 bg-forest border border-flare/20 rounded text-xs font-bebas text-flare tracking-wider">
          {userFetching ? "…" : "SEARCH"}
        </button>
      </div>
      {userError && <p className="text-red-400 text-xs font-mono mb-3">User not found</p>}
      {userData && (
        <div className="space-y-4">
          <div className="border border-ash/20 rounded p-3 text-xs font-grotesk">
            <div className="grid grid-cols-2 gap-2">
              <div><span className="text-ash">Email: </span><span className="text-bone">{(userData as any).email}</span></div>
              <div><span className="text-ash">XP Balance: </span><span className="text-gold">◆ {(xpData as any)?.xp_balance ?? 0}</span></div>
              <div><span className="text-ash">Claims: </span><span className="text-bone">{(claims as any[])?.length ?? 0}</span></div>
              <div><span className="text-ash">Created: </span><span className="text-bone">{new Date((userData as any).created_at).toLocaleDateString()}</span></div>
            </div>
          </div>
          {(claims as any[])?.length > 0 && (
            <div>
              <div className="font-bebas text-bone tracking-wider text-xs mb-2">CLAIMS</div>
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="text-ash border-b border-ash/20">
                    <th className="text-left py-1 pr-2">TEAM</th>
                    <th className="py-1 pr-2">PRICE</th>
                    <th className="py-1">STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {(claims as any[]).map((c: any) => (
                    <tr key={c.id} className="border-b border-ash/10">
                      <td className="py-1 pr-2 text-bone">{c.participant_id}</td>
                      <td className="py-1 pr-2 text-gold">R {c.price}</td>
                      <td className="py-1 text-ash">{c.payment_status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </Module>
  );
}

// ─── Module 7: Debug Terminal ─────────────────────────────────────────────────
const MOCK_LOGS = [
  { id: "1", timestamp: new Date().toISOString(), severity: "INFO", module: "SYSTEM", message: "Build sweep complete. No broken components found." },
  { id: "2", timestamp: new Date().toISOString(), severity: "INFO", module: "SYSTEM", message: "Admin dashboard initialised." },
  { id: "3", timestamp: new Date().toISOString(), severity: "INFO", module: "AUTH", message: "Admin access granted via env key." },
];

function DebugTerminal() {
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [keyword, setKeyword] = useState("");
  const [liveMode, setLiveMode] = useState(true);
  const terminalRef = useRef<HTMLDivElement>(null);

  const { data: liveLogs } = useGetLogs(
    { severity: severityFilter !== "ALL" ? (severityFilter as any) : undefined },
    { query: { refetchInterval: liveMode ? 3000 : false } as any }
  );

  const allLogs = (liveLogs && (liveLogs as any[]).length > 0) ? liveLogs as any[] : MOCK_LOGS;

  const filtered = allLogs.filter((l: any) => {
    if (severityFilter !== "ALL" && l.severity !== severityFilter) return false;
    if (moduleFilter !== "ALL" && l.module !== moduleFilter) return false;
    if (keyword && !l.message?.toLowerCase().includes(keyword.toLowerCase())) return false;
    return true;
  });

  useEffect(() => {
    if (liveMode && terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [filtered.length, liveMode]);

  const exportLog = () => {
    const csv = ["timestamp,severity,module,message", ...filtered.map((l: any) =>
      `"${l.timestamp}","${l.severity}","${l.module}","${l.message}"`
    )].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `debug-log-${Date.now()}.csv`; a.click();
  };

  const modules = [...new Set(allLogs.map((l: any) => l.module).filter(Boolean))];

  return (
    <Module title="7 — DEBUG TERMINAL">
      <div className="flex flex-wrap gap-2 mb-3">
        <select value={severityFilter} onChange={e => setSeverityFilter(e.target.value)}
          className="bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono">
          <option value="ALL">ALL SEVERITY</option>
          {["INFO","WARN","ERROR","CRITICAL"].map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={moduleFilter} onChange={e => setModuleFilter(e.target.value)}
          className="bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono">
          <option value="ALL">ALL MODULES</option>
          {modules.map((m: string) => <option key={m}>{m}</option>)}
        </select>
        <input type="text" placeholder="Search…" value={keyword} onChange={e => setKeyword(e.target.value)}
          className="flex-1 min-w-[120px] bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono" />
        <label className="flex items-center gap-1 text-xs font-grotesk text-ash cursor-pointer">
          <input type="checkbox" checked={liveMode} onChange={e => setLiveMode(e.target.checked)} className="accent-gold" />
          LIVE TAIL
        </label>
        <button onClick={exportLog} className="px-2 py-1 border border-ash/30 rounded text-[10px] font-bebas text-ash tracking-wider">EXPORT</button>
      </div>
      <div ref={terminalRef} className="bg-black border border-ash/20 rounded h-64 overflow-y-auto p-3 font-mono text-[11px] space-y-1">
        {filtered.map((l: any) => (
          <div key={l.id} className="flex gap-2 items-start">
            <span className="text-ash/50 shrink-0">{new Date(l.timestamp).toLocaleTimeString()}</span>
            <Badge severity={l.severity} />
            <span className="text-ash/70 shrink-0 w-16">{l.module}</span>
            <span className="text-bone/80 break-all">{l.message}</span>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-ash/40 text-center py-8">No log entries match your filters</div>
        )}
      </div>
    </Module>
  );
}

// ─── Module 8: Analytics Panel ────────────────────────────────────────────────
function Analytics() {
  const { data: status } = useGetAdminStatus({ query: { refetchInterval: 30000 } as any });
  const xpChartData = [
    { time: "00:00", xp: 0 }, { time: "04:00", xp: 0 },
    { time: "08:00", xp: 0 }, { time: "12:00", xp: 0 },
    { time: "16:00", xp: 0 }, { time: "20:00", xp: 0 },
  ];

  const exportMetrics = () => {
    const csv = `metric,value\nTotal Spins,${status?.total_spins ?? 0}\nTotal Claims,${status?.total_claims ?? 0}\nPending,${status?.pending_claims ?? 0}`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `metrics-${Date.now()}.csv`; a.click();
  };

  const convRate = status?.total_spins && status?.total_claims
    ? ((status.total_claims / status.total_spins) * 100).toFixed(1)
    : "0.0";

  return (
    <Module title="8 — ANALYTICS">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
        <Stat label="Total Spins" value={status?.total_spins ?? 0} />
        <Stat label="Total Claims" value={status?.total_claims ?? 0} />
        <Stat label="Conversion Rate" value={`${convRate}%`} />
        <Stat label="Most Landed Jersey" value="TBC" />
        <Stat label="Most Respun Jersey" value="TBC" />
        <Stat label="XP Rate / Session" value="0" />
      </div>

      <div className="mb-4">
        <div className="font-grotesk text-ash text-xs mb-2">XP ACCUMULATION (placeholder)</div>
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={xpChartData}>
            <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#4A4A4A" }} />
            <YAxis tick={{ fontSize: 10, fill: "#4A4A4A" }} />
            <Tooltip contentStyle={{ background: "#1C1C1C", border: "1px solid #4A4A4A", borderRadius: 4, fontSize: 11 }} />
            <Line type="monotone" dataKey="xp" stroke="#C9A84C" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <button onClick={exportMetrics} className="px-3 py-1.5 border border-ash/30 rounded text-xs font-bebas text-ash tracking-wider hover:text-bone transition-colors">
        EXPORT METRICS CSV
      </button>
    </Module>
  );
}

// ─── Root Dashboard ───────────────────────────────────────────────────────────
export function AdminDashboard() {
  const authed = useAdminAuth();
  const [activeTab, setActiveTab] = useState<"dashboard" | "launchpad">("dashboard");

  if (authed === null) return null;

  return (
    <div className="min-h-screen bg-void text-bone">
      <header className="sticky top-0 z-50 h-[56px] bg-concrete border-b border-ash/30 flex items-center justify-between px-4">
        <div className="font-bebas text-gold tracking-widest text-lg">KIT HUNTER — ADMIN</div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`font-bebas text-sm tracking-widest px-3 py-1 rounded transition-colors ${
              activeTab === "dashboard"
                ? "bg-gold/20 text-gold border border-gold/40"
                : "text-ash hover:text-bone border border-transparent"
            }`}
          >
            DASHBOARD
          </button>
          <button
            onClick={() => setActiveTab("launchpad")}
            className={`font-bebas text-sm tracking-widest px-3 py-1 rounded transition-colors ${
              activeTab === "launchpad"
                ? "bg-neon/10 text-neon border border-neon/40"
                : "text-ash hover:text-neon border border-transparent"
            }`}
          >
            LAUNCH PAD
          </button>
        </div>
        <div className="font-mono text-ash text-xs">SYS/ADMIN</div>
      </header>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {activeTab === "launchpad" ? (
          <LaunchPad />
        ) : (
          <>
            <ApiConnectionsModule />
            <SystemStatus />
            <WeightControl />
            <XpConfig />
            <OrderManagement />
            <PhaseManagement />
            <ParticipantsPanel />
            <UserTracking />
            <DebugTerminal />
            <Analytics />
          </>
        )}
      </div>
    </div>
  );
}
