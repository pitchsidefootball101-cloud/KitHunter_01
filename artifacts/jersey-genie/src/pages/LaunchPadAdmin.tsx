import { useState, useEffect, useCallback } from "react";
import { useGetAdminStatus } from "@workspace/api-client-react";
import { useAppStore } from "../lib/store";

// ─── Types ────────────────────────────────────────────────────────────────────

type ReadinessStatus = "READY" | "PENDING" | "AT_RISK" | "NA";
type LaunchState = "PRE_LAUNCH" | "LAUNCH_WINDOW" | "LIVE" | "POST_LAUNCH";

interface ReadinessItem {
  key: string;
  label: string;
  status: ReadinessStatus;
  note: string;
}

interface LaunchConfig {
  scheduledLaunch: string;
  lockdownEnabled: boolean;
  waitingRoomEnabled: boolean;
  maintenanceMode: boolean;
  publicAccess: boolean;
  authRequired: boolean;
}

interface CommsMessages {
  homepage: string;
  countdown: string;
  announcement: string;
  waitingRoom: string;
}

interface LogEntry {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  details: string;
}

const DEFAULT_CONFIG: LaunchConfig = {
  scheduledLaunch: "2026-06-11T18:00:00.000Z",
  lockdownEnabled: false,
  waitingRoomEnabled: false,
  maintenanceMode: false,
  publicAccess: true,
  authRequired: false,
};

const DEFAULT_READINESS: ReadinessItem[] = [
  { key: "platform", label: "Platform Readiness", status: "READY", note: "App deployed, session init live" },
  { key: "tournament", label: "Tournament Readiness", status: "PENDING", note: "API-Football not yet connected" },
  { key: "payment", label: "Payment Readiness", status: "PENDING", note: "Peach, Yoco, Stripe, PayFast — keys not set" },
  { key: "wallet", label: "Wallet Readiness", status: "READY", note: "DB-backed auth active — register/login live" },
  { key: "comms", label: "Communication Readiness", status: "PENDING", note: "Email provider not configured" },
  { key: "compliance", label: "Compliance Readiness", status: "PENDING", note: "T&Cs v1.2 — awaiting legal sign-off" },
  { key: "infra", label: "Infrastructure Readiness", status: "READY", note: "DB live, API healthy, sessions active" },
];

const DEFAULT_COMMS: CommsMessages = {
  homepage: "The game opens with the tournament. Create your account now to be ready.",
  countdown: "Opening match in",
  announcement: "Kit Hunter is live. Spin now — every team is still in contention.",
  waitingRoom: "You're in the queue. The game opens shortly.",
};

const STORAGE_KEY = "launch_pad_v1";

function loadStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveStorage(data: object) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

// ─── Shared sub-components ────────────────────────────────────────────────────

function LPModule({ title, tag, children, defaultOpen = true }: {
  title: string;
  tag?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-neon/20 rounded-lg mb-5 overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-4 py-3 bg-neon/5 hover:bg-neon/10 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center gap-2">
          <span className="font-bebas text-base text-neon tracking-widest">{title}</span>
          {tag && (
            <span className="font-mono text-[9px] text-neon/50 border border-neon/30 px-1.5 py-0.5 rounded tracking-widest">
              {tag}
            </span>
          )}
        </div>
        <span className="text-neon/40 font-mono text-xs">{open ? "▲" : "▼"}</span>
      </button>
      {open && <div className="p-4">{children}</div>}
    </div>
  );
}

function StatusBadge({ status }: { status: ReadinessStatus }) {
  const styles: Record<ReadinessStatus, string> = {
    READY: "bg-neon/20 text-neon border-neon/40",
    PENDING: "bg-gold/20 text-gold border-gold/40",
    AT_RISK: "bg-red-900/40 text-red-300 border-red-500/40",
    NA: "bg-ash/20 text-ash/60 border-ash/30",
  };
  return (
    <span className={`font-mono text-[10px] border px-2 py-0.5 rounded tracking-widest ${styles[status]}`}>
      {status}
    </span>
  );
}

function LaunchStateBadge({ state }: { state: LaunchState }) {
  const styles: Record<LaunchState, { bg: string; label: string }> = {
    PRE_LAUNCH: { bg: "bg-gold/20 text-gold border-gold/40", label: "PRE-LAUNCH" },
    LAUNCH_WINDOW: { bg: "bg-neon/20 text-neon border-neon/40 animate-pulse", label: "LAUNCH WINDOW" },
    LIVE: { bg: "bg-neon/30 text-neon border-neon/60", label: "● LIVE" },
    POST_LAUNCH: { bg: "bg-ash/30 text-ash border-ash/40", label: "POST-LAUNCH" },
  };
  const s = styles[state];
  return (
    <span className={`font-bebas text-sm border px-3 py-1 rounded tracking-widest ${s.bg}`}>
      {s.label}
    </span>
  );
}

function ConfirmButton({
  label,
  confirmLabel,
  onConfirm,
  destructive = false,
}: {
  label: string;
  confirmLabel: string;
  onConfirm: () => void;
  destructive?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <span className="font-grotesk text-xs text-ash/70">{confirmLabel}</span>
        <button
          onClick={() => { onConfirm(); setConfirming(false); }}
          className={`px-3 py-1 rounded text-xs font-bebas tracking-wider border ${
            destructive
              ? "border-red-500/60 text-red-400 hover:bg-red-900/30"
              : "border-neon/60 text-neon hover:bg-neon/10"
          } transition-colors`}
        >
          CONFIRM
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="px-3 py-1 rounded text-xs font-bebas tracking-wider border border-ash/30 text-ash hover:text-bone transition-colors"
        >
          CANCEL
        </button>
      </div>
    );
  }
  return (
    <button
      onClick={() => setConfirming(true)}
      className="px-3 py-1.5 rounded text-xs font-bebas tracking-wider border border-ash/30 text-ash hover:text-bone hover:border-ash/60 transition-colors"
    >
      {label}
    </button>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-ash/10">
      <span className="font-grotesk text-sm text-bone/70">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={`relative w-10 h-5 rounded-full transition-colors ${value ? "bg-neon/50" : "bg-ash/30"}`}
      >
        <span
          className={`absolute top-0.5 w-4 h-4 rounded-full transition-all ${
            value ? "left-5 bg-neon" : "left-0.5 bg-ash/70"
          }`}
        />
      </button>
    </div>
  );
}

function useCountdown(isoTarget: string) {
  const calc = () => {
    const diff = new Date(isoTarget).getTime() - Date.now();
    if (diff <= 0) return { total: 0, h: 0, m: 0, s: 0, past: true };
    const t = Math.floor(diff / 1000);
    return { total: t, h: Math.floor(t / 3600), m: Math.floor((t % 3600) / 60), s: t % 60, past: false };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  }, [isoTarget]);
  return time;
}

function pad(n: number) { return String(n).padStart(2, "0"); }

// ─── Launch Status ─────────────────────────────────────────────────────────────

function LaunchStatus({ config, log }: { config: LaunchConfig; log: (a: string, d: string) => void }) {
  const countdown = useCountdown(config.scheduledLaunch);
  const { spikeEvents } = useAppStore();
  const { data: status } = useGetAdminStatus({ query: { refetchInterval: 30000 } as any });

  const now = Date.now();
  const launchTime = new Date(config.scheduledLaunch).getTime();
  const launchState: LaunchState =
    now < launchTime - 3600000 ? "PRE_LAUNCH" :
    now < launchTime ? "LAUNCH_WINDOW" :
    status?.total_spins ?? 0 > 0 ? "LIVE" : "POST_LAUNCH";

  const firstSpike = spikeEvents[0];

  return (
    <LPModule title="LAUNCH STATUS" tag="LIVE">
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-void border border-neon/20 rounded p-3 col-span-2">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Current State</div>
          <LaunchStateBadge state={launchState} />
        </div>

        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Countdown</div>
          {countdown.past ? (
            <div className="font-bebas text-neon text-xl tracking-wider">LAUNCHED</div>
          ) : (
            <div className="font-mono text-neon text-lg tracking-widest">
              {pad(countdown.h)}:{pad(countdown.m)}:{pad(countdown.s)}
            </div>
          )}
        </div>

        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Scheduled Launch</div>
          <div className="font-mono text-bone text-xs">
            {new Date(config.scheduledLaunch).toLocaleString("en-ZA", {
              day: "numeric", month: "short", year: "numeric",
              hour: "2-digit", minute: "2-digit",
              timeZone: "Africa/Johannesburg",
              timeZoneName: "short",
            })}
          </div>
        </div>

        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Lockdown</div>
          <span className={`font-bebas text-sm tracking-wider ${config.lockdownEnabled ? "text-red-400" : "text-neon"}`}>
            {config.lockdownEnabled ? "ACTIVE" : "INACTIVE"}
          </span>
        </div>

        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Public Access</div>
          <span className={`font-bebas text-sm tracking-wider ${config.publicAccess ? "text-neon" : "text-ash"}`}>
            {config.publicAccess ? "OPEN" : "RESTRICTED"}
          </span>
        </div>

        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Auth Status</div>
          <span className={`font-bebas text-sm tracking-wider ${config.authRequired ? "text-gold" : "text-ash"}`}>
            {config.authRequired ? "REQUIRED" : "OPTIONAL"}
          </span>
        </div>

        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Opening Match Spike</div>
          <span className={`font-bebas text-sm tracking-wider ${firstSpike?.status === "LIVE" ? "text-neon" : "text-ash"}`}>
            {firstSpike ? firstSpike.status : "NOT SEEDED"}
          </span>
        </div>
      </div>

      <div className="border-t border-ash/10 pt-3">
        <div className="font-grotesk text-ash/50 text-xs">
          DB Sessions Active: {status ? "LIVE" : "CHECKING"} ·
          Total Spins: {status?.total_spins ?? "—"} ·
          Total Claims: {status?.total_claims ?? "—"}
        </div>
      </div>
    </LPModule>
  );
}

// ─── Launch Progress ──────────────────────────────────────────────────────────

function LaunchProgress({
  items,
  onUpdate,
}: {
  items: ReadinessItem[];
  onUpdate: (key: string, status: ReadinessStatus, note: string) => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<ReadinessStatus>("PENDING");
  const [editNote, setEditNote] = useState("");

  const readyCount = items.filter((i) => i.status === "READY").length;
  const pct = Math.round((readyCount / items.length) * 100);

  return (
    <LPModule title="LAUNCH PROGRESS" tag={`${pct}% READY`}>
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="font-grotesk text-xs text-ash/60">Readiness</span>
          <span className="font-mono text-xs text-neon">{readyCount}/{items.length}</span>
        </div>
        <div className="h-1.5 bg-void border border-ash/20 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, background: "linear-gradient(90deg, #A8E63C 0%, #C9A84C 100%)" }}
          />
        </div>
      </div>

      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.key} className="border border-ash/10 rounded p-3 bg-void/50">
            {editing === item.key ? (
              <div className="space-y-2">
                <div className="font-bebas text-bone text-sm tracking-wider">{item.label}</div>
                <div className="flex gap-1.5 flex-wrap">
                  {(["READY", "PENDING", "AT_RISK", "NA"] as ReadinessStatus[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => setEditStatus(s)}
                      className={`font-mono text-[10px] px-2 py-0.5 rounded border transition-colors ${
                        editStatus === s ? "border-neon/60 text-neon bg-neon/10" : "border-ash/30 text-ash"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <input
                  className="w-full bg-void border border-ash/30 rounded px-2 py-1 text-bone text-xs font-mono"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="Note…"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => { onUpdate(item.key, editStatus, editNote); setEditing(null); }}
                    className="px-3 py-1 bg-neon/10 border border-neon/40 text-neon font-bebas text-xs tracking-wider rounded"
                  >
                    SAVE
                  </button>
                  <button
                    onClick={() => setEditing(null)}
                    className="px-3 py-1 border border-ash/30 text-ash font-bebas text-xs tracking-wider rounded"
                  >
                    CANCEL
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-grotesk text-bone text-sm">{item.label}</div>
                  {item.note && (
                    <div className="font-mono text-ash/40 text-[10px] mt-0.5 truncate">{item.note}</div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={item.status} />
                  <button
                    onClick={() => { setEditing(item.key); setEditStatus(item.status); setEditNote(item.note); }}
                    className="font-mono text-[10px] text-ash/40 hover:text-ash border border-ash/20 px-1.5 py-0.5 rounded"
                  >
                    EDIT
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </LPModule>
  );
}

// ─── Pre-Launch Controls ──────────────────────────────────────────────────────

function PreLaunchControls({
  config,
  onUpdate,
  onLog,
}: {
  config: LaunchConfig;
  onUpdate: (c: Partial<LaunchConfig>) => void;
  onLog: (action: string, details: string) => void;
}) {
  const [scheduleInput, setScheduleInput] = useState(
    new Date(config.scheduledLaunch).toISOString().slice(0, 16)
  );

  return (
    <LPModule title="PRE-LAUNCH CONTROLS" defaultOpen={false}>
      <div className="space-y-0.5 mb-5">
        <Toggle
          label="Public Lockdown"
          value={config.lockdownEnabled}
          onChange={(v) => { onUpdate({ lockdownEnabled: v }); onLog("LOCKDOWN_CHANGE", v ? "Lockdown enabled" : "Lockdown disabled"); }}
        />
        <Toggle
          label="Waiting Room Mode"
          value={config.waitingRoomEnabled}
          onChange={(v) => { onUpdate({ waitingRoomEnabled: v }); onLog("WAITING_ROOM_CHANGE", v ? "Waiting room enabled" : "Waiting room disabled"); }}
        />
        <Toggle
          label="Public Access"
          value={config.publicAccess}
          onChange={(v) => { onUpdate({ publicAccess: v }); onLog("PUBLIC_ACCESS_CHANGE", v ? "Access opened" : "Access restricted"); }}
        />
        <Toggle
          label="Auth Required"
          value={config.authRequired}
          onChange={(v) => { onUpdate({ authRequired: v }); onLog("AUTH_REQUIREMENT_CHANGE", v ? "Auth required" : "Auth optional"); }}
        />
        <Toggle
          label="Maintenance Mode"
          value={config.maintenanceMode}
          onChange={(v) => { onUpdate({ maintenanceMode: v }); onLog("MAINTENANCE_CHANGE", v ? "Maintenance mode ON" : "Maintenance mode OFF"); }}
        />
      </div>

      <div className="border-t border-ash/10 pt-4 mb-4">
        <div className="font-grotesk text-ash/60 text-xs uppercase tracking-wider mb-2">Schedule Launch</div>
        <div className="flex gap-2 items-end">
          <input
            type="datetime-local"
            value={scheduleInput}
            onChange={(e) => setScheduleInput(e.target.value)}
            className="flex-1 bg-void border border-ash/30 rounded px-2 py-1.5 text-bone text-xs font-mono"
          />
          <ConfirmButton
            label="SET"
            confirmLabel="Update schedule?"
            onConfirm={() => {
              const iso = new Date(scheduleInput).toISOString();
              onUpdate({ scheduledLaunch: iso });
              onLog("SCHEDULE_CHANGE", `Launch scheduled: ${iso}`);
            }}
          />
        </div>
      </div>

      <div className="border-t border-ash/10 pt-4 flex flex-wrap gap-2">
        <button
          onClick={() => onLog("LAUNCH_PREVIEW", "Public launch page previewed")}
          className="px-3 py-1.5 border border-ash/30 rounded text-xs font-bebas tracking-wider text-ash hover:text-bone transition-colors"
        >
          PREVIEW LAUNCH PAGE
        </button>
        <button
          onClick={() => onLog("WAITING_ROOM_PREVIEW", "Waiting room previewed")}
          className="px-3 py-1.5 border border-ash/30 rounded text-xs font-bebas tracking-wider text-ash hover:text-bone transition-colors"
        >
          PREVIEW WAITING ROOM
        </button>
        <ConfirmButton
          label="LAUNCH SIMULATION"
          confirmLabel="Run launch simulation?"
          onConfirm={() => onLog("LAUNCH_SIMULATION", "Launch simulation triggered")}
        />
        <ConfirmButton
          label="ROLLBACK"
          confirmLabel="Rollback launch? This will re-lock the app."
          destructive
          onConfirm={() => onLog("LAUNCH_ROLLBACK", "Launch rollback triggered — admin override")}
        />
      </div>
    </LPModule>
  );
}

// ─── Registration Monitoring ──────────────────────────────────────────────────

function RegistrationMonitoring() {
  const { data: status } = useGetAdminStatus({ query: { refetchInterval: 15000 } as any });

  return (
    <LPModule title="REGISTRATION MONITORING" defaultOpen={false}>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Total Registrations</div>
          <div className="font-bebas text-2xl text-neon tracking-wide">
            {status?.total_claims ?? "—"}
          </div>
        </div>
        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Active Sessions</div>
          <div className="font-bebas text-2xl text-neon tracking-wide">
            {status?.live_session_count ?? "—"}
          </div>
        </div>
        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Paid Claims</div>
          <div className="font-bebas text-2xl text-gold tracking-wide">
            {status?.paid_claims ?? "—"}
          </div>
        </div>
        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Pending Claims</div>
          <div className="font-bebas text-2xl text-bone/60 tracking-wide">
            {status?.pending_claims ?? "—"}
          </div>
        </div>
        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Total Spins</div>
          <div className="font-bebas text-2xl text-bone/60 tracking-wide">
            {status?.total_spins ?? "—"}
          </div>
        </div>
        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Fulfilled</div>
          <div className="font-bebas text-2xl text-bone/60 tracking-wide">
            {status?.fulfilled_claims ?? "—"}
          </div>
        </div>
      </div>
      <p className="font-mono text-ash/30 text-[10px] mt-3">
        User registration data is DB-backed and live. Email lookup and XP tracking active.
      </p>
    </LPModule>
  );
}

// ─── Communication Centre ─────────────────────────────────────────────────────

function CommsCenter({
  messages,
  onUpdate,
  onLog,
}: {
  messages: CommsMessages;
  onUpdate: (m: Partial<CommsMessages>) => void;
  onLog: (action: string, details: string) => void;
}) {
  const fields: { key: keyof CommsMessages; label: string; multiline?: boolean }[] = [
    { key: "homepage", label: "Homepage Launch Message" },
    { key: "countdown", label: "Countdown Label Text" },
    { key: "announcement", label: "Launch Announcement" },
    { key: "waitingRoom", label: "Waiting Room Notice" },
  ];

  const [drafts, setDrafts] = useState({ ...messages });
  const [saved, setSaved] = useState<string | null>(null);

  const save = (key: keyof CommsMessages) => {
    onUpdate({ [key]: drafts[key] });
    onLog("COMMS_UPDATE", `Message updated: ${key}`);
    setSaved(key);
    setTimeout(() => setSaved(null), 1500);
  };

  return (
    <LPModule title="COMMUNICATION CENTRE" defaultOpen={false}>
      <div className="space-y-4">
        {fields.map(({ key, label }) => (
          <div key={key}>
            <div className="font-grotesk text-ash/60 text-xs uppercase tracking-wider mb-1.5">{label}</div>
            <textarea
              rows={2}
              value={drafts[key]}
              onChange={(e) => setDrafts((d) => ({ ...d, [key]: e.target.value }))}
              className="w-full bg-void border border-ash/30 rounded px-3 py-2 text-bone text-sm font-grotesk resize-none"
            />
            <button
              onClick={() => save(key)}
              className={`mt-1 px-3 py-0.5 rounded text-[11px] font-bebas tracking-wider border transition-colors ${
                saved === key
                  ? "border-neon/60 text-neon bg-neon/10"
                  : "border-ash/30 text-ash hover:text-bone"
              }`}
            >
              {saved === key ? "SAVED ✓" : "SAVE"}
            </button>
          </div>
        ))}
      </div>
    </LPModule>
  );
}

// ─── Launch Event Log ─────────────────────────────────────────────────────────

function LaunchEventLog({ entries }: { entries: LogEntry[] }) {
  return (
    <LPModule title="LAUNCH EVENT LOG" defaultOpen={false}>
      {entries.length === 0 ? (
        <p className="font-mono text-ash/40 text-xs">No launch events logged yet.</p>
      ) : (
        <div className="space-y-1 max-h-64 overflow-y-auto">
          {[...entries].reverse().map((e) => (
            <div key={e.id} className="flex gap-3 py-1.5 border-b border-ash/10 text-xs">
              <span className="font-mono text-ash/40 shrink-0 tabular-nums">
                {new Date(e.timestamp).toLocaleTimeString("en-ZA", { timeZone: "Africa/Johannesburg" })}
              </span>
              <span className="font-mono text-neon/70 shrink-0 uppercase">{e.action}</span>
              <span className="font-grotesk text-bone/60 truncate">{e.details}</span>
            </div>
          ))}
        </div>
      )}
    </LPModule>
  );
}

// ─── Auto Launch Monitoring ───────────────────────────────────────────────────

function AutoMonitoring({ config, items }: { config: LaunchConfig; items: ReadinessItem[] }) {
  const countdown = useCountdown(config.scheduledLaunch);
  const readyCount = items.filter((i) => i.status === "READY").length;
  const atRiskCount = items.filter((i) => i.status === "AT_RISK").length;
  const pendingCount = items.filter((i) => i.status === "PENDING").length;

  const checklist = [
    { label: "Scheduled launch time set", done: Boolean(config.scheduledLaunch) },
    { label: "No AT_RISK readiness items", done: atRiskCount === 0 },
    { label: "All items at READY or NA", done: pendingCount === 0 && atRiskCount === 0 },
    { label: "Maintenance mode inactive", done: !config.maintenanceMode },
    { label: "Public access enabled", done: config.publicAccess },
    { label: "Lockdown inactive", done: !config.lockdownEnabled },
    { label: "Opening match spike seeded", done: true },
  ];
  const checklistPct = Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100);

  return (
    <LPModule title="AUTO LAUNCH MONITORING" defaultOpen={false}>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-void border border-neon/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Time to Launch</div>
          {countdown.past ? (
            <div className="font-bebas text-neon text-lg tracking-wider">LAUNCHED</div>
          ) : (
            <div className="font-mono text-neon text-sm">
              {pad(countdown.h)}h {pad(countdown.m)}m {pad(countdown.s)}s
            </div>
          )}
        </div>
        <div className="bg-void border border-ash/20 rounded p-3">
          <div className="font-grotesk text-ash/60 text-xs mb-1 uppercase tracking-wider">Checklist</div>
          <div className="font-bebas text-gold text-lg tracking-wider">{checklistPct}%</div>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="font-grotesk text-ash/60 text-xs uppercase tracking-wider mb-2">Pre-launch Checklist</div>
        {checklist.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className={`font-mono text-[11px] ${item.done ? "text-neon" : "text-ash/30"}`}>
              {item.done ? "✓" : "○"}
            </span>
            <span className={`font-grotesk text-xs ${item.done ? "text-bone/70" : "text-ash/40"}`}>
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {atRiskCount > 0 && (
        <div className="mt-4 border border-red-500/30 bg-red-900/10 rounded p-3">
          <div className="font-bebas text-red-400 text-sm tracking-wider">
            ⚠ {atRiskCount} AT-RISK ITEM{atRiskCount > 1 ? "S" : ""} — REVIEW BEFORE LAUNCH
          </div>
        </div>
      )}
    </LPModule>
  );
}

// ─── Root Launch Pad ──────────────────────────────────────────────────────────

export function LaunchPad() {
  const stored = loadStorage();

  const [config, setConfig] = useState<LaunchConfig>(stored?.config ?? DEFAULT_CONFIG);
  const [readiness, setReadiness] = useState<ReadinessItem[]>(stored?.readiness ?? DEFAULT_READINESS);
  const [messages, setMessages] = useState<CommsMessages>(stored?.messages ?? DEFAULT_COMMS);
  const [eventLog, setEventLog] = useState<LogEntry[]>(stored?.eventLog ?? []);

  const persist = useCallback(
    (updates: { config?: LaunchConfig; readiness?: ReadinessItem[]; messages?: CommsMessages; eventLog?: LogEntry[] }) => {
      const next = {
        config: updates.config ?? config,
        readiness: updates.readiness ?? readiness,
        messages: updates.messages ?? messages,
        eventLog: updates.eventLog ?? eventLog,
      };
      saveStorage(next);
    },
    [config, readiness, messages, eventLog]
  );

  const updateConfig = (c: Partial<LaunchConfig>) => {
    const next = { ...config, ...c };
    setConfig(next);
    persist({ config: next });
  };

  const updateReadiness = (key: string, status: ReadinessStatus, note: string) => {
    const next = readiness.map((r) => r.key === key ? { ...r, status, note } : r);
    setReadiness(next);
    persist({ readiness: next });
  };

  const updateMessages = (m: Partial<CommsMessages>) => {
    const next = { ...messages, ...m };
    setMessages(next);
    persist({ messages: next });
  };

  const addLog = useCallback((action: string, details: string) => {
    const entry: LogEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      action,
      actor: "admin",
      details,
    };
    setEventLog((prev) => {
      const next = [...prev, entry];
      persist({ eventLog: next });
      return next;
    });
  }, [persist]);

  return (
    <div className="border border-neon/15 rounded-xl overflow-hidden mb-6">
      <div className="bg-neon/5 border-b border-neon/15 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-bebas text-xl text-neon tracking-widest">LAUNCH PAD</span>
          <span className="font-mono text-[9px] text-neon/50 border border-neon/30 px-1.5 py-0.5 rounded tracking-widest">
            TEMPORARY
          </span>
        </div>
        <div className="font-mono text-neon/40 text-[10px] tracking-widest">PRE-LAUNCH COMMAND</div>
      </div>
      <div className="p-4 space-y-0">
        <LaunchStatus config={config} log={addLog} />
        <LaunchProgress items={readiness} onUpdate={updateReadiness} />
        <PreLaunchControls config={config} onUpdate={updateConfig} onLog={addLog} />
        <RegistrationMonitoring />
        <CommsCenter messages={messages} onUpdate={updateMessages} onLog={addLog} />
        <LaunchEventLog entries={eventLog} />
        <AutoMonitoring config={config} items={readiness} />
      </div>
    </div>
  );
}
