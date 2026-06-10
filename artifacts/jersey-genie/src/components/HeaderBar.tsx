import { Bell } from "lucide-react";
import { useAppStore } from "../lib/store";
import { useGetUserState } from "@workspace/api-client-react";
import { formatXp } from "../lib/utils";
import { PersistentNav } from "./PersistentNav";
import { AuthButton } from "./overlays/AuthOverlay";

export function HeaderBar() {
  const { sessionId, sessionXp, setOverlay, authUser } = useAppStore();
  const { data: userState } = useGetUserState({
    query: { enabled: !!sessionId } as any,
  });

  const spikeEvents = userState?.spike_events || [];
  const activeSpike = spikeEvents.find(
    (e) => e.status === "LIVE" || e.status === "UPCOMING"
  );

  // Tournament start date — hardcoded for WC 2026 (Jun 11 kick-off)
  const TOURNAMENT_DATE = "JUN 11";

  return (
    <header className="h-[56px] flex items-center justify-between px-4 z-10 shrink-0">
      {/* Left: XP (hidden when no auth user, shown as session xp always) */}
      <div className="flex items-center gap-1.5 min-w-[72px]">
        <span className="font-mono text-gold font-bold text-base leading-none">◆</span>
        <span className="font-mono text-gold font-bold text-base leading-none tracking-tight">
          {formatXp(sessionXp)}
        </span>
      </div>

      {/* Centre: nav icons */}
      <PersistentNav />

      {/* Right: countdown + spike bell + auth */}
      <div className="flex items-center gap-1 min-w-[72px] justify-end">
        <div className="font-mono text-ash/60 text-[10px] tracking-tight hidden xs:flex items-center gap-0.5">
          <span className="text-[8px]">▶</span>
          <span>{TOURNAMENT_DATE}</span>
        </div>
        <button
          onClick={() => activeSpike && setOverlay("spike")}
          className={`w-8 h-8 flex items-center justify-center rounded-full transition-colors ${
            activeSpike
              ? "text-forest animate-pulse bg-forest/20"
              : "text-ash/40"
          }`}
        >
          <Bell size={15} strokeWidth={1.5} />
        </button>
        <AuthButton />
      </div>
    </header>
  );
}
