import { useEffect, useRef, useState } from "react";
import { useInitSession, useGetUserState } from "@workspace/api-client-react";
import { useAppStore } from "../lib/store";
import { Tunnel } from "../components/Tunnel";
import { KitRoom } from "../components/KitRoom";
import { Locker } from "../components/Locker";
import { PaymentOverlay } from "../components/overlays/PaymentOverlay";
import { JerseyDetailOverlay } from "../components/overlays/JerseyDetailOverlay";
import { SpikePeriodOverlay } from "../components/overlays/SpikePeriodOverlay";
import { EmailCaptureOverlay } from "../components/overlays/EmailCaptureOverlay";
import { AuthOverlay } from "../components/overlays/AuthOverlay";
import { ComingSoonOverlay } from "../components/overlays/ComingSoonOverlay";
import { AnimatePresence, motion } from "framer-motion";

export function GameContainer() {
  const {
    sessionId,
    setSessionId,
    setSessionXp,
    currentPosition,
    activeOverlay,
    spikeEvents,
    setSpikeEvents,
  } = useAppStore();

  const initSession = useInitSession();
  const initSessionRef = useRef(initSession);
  initSessionRef.current = initSession;

  const { data: userState } = useGetUserState({
    query: { enabled: !!sessionId } as any,
  });

  useEffect(() => {
    document.documentElement.classList.add("dark");
    if (!sessionId) {
      initSessionRef.current.mutate(
        { data: {} },
        {
          onSuccess: (data) => {
            setSessionId(data.session_id);
            setSessionXp(data.xp_balance);
            if ((data as any).spike_events) {
              setSpikeEvents((data as any).spike_events);
            }
          },
        }
      );
    }
  }, [sessionId, setSessionId, setSessionXp, setSpikeEvents]);

  useEffect(() => {
    if (userState?.xp_balance !== undefined) {
      setSessionXp(userState.xp_balance);
    }
    if ((userState as any)?.spike_events) {
      setSpikeEvents((userState as any).spike_events);
    }
  }, [userState, setSessionXp, setSpikeEvents]);

  // Derive game lock from the earliest LIVE or UPCOMING spike event's kickoff time.
  // Game is locked until the first spike event (opening match) kickoff has passed.
  const openingEvent = spikeEvents.find(
    (e) => e.status === "LIVE" || e.status === "UPCOMING"
  );
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  const gameIsLocked = openingEvent
    ? now < new Date(openingEvent.kickoff).getTime()
    : false;

  if (!sessionId) {
    return (
      <div className="h-[100dvh] w-[390px] mx-auto bg-void flex items-center justify-center font-bebas text-bone text-2xl tracking-widest animate-pulse">
        LOADING...
      </div>
    );
  }

  return (
    <div className="h-[100dvh] w-full max-w-[390px] mx-auto bg-void relative overflow-hidden flex flex-col">
      <AnimatePresence mode="wait">
        {currentPosition === "tunnel" && (
          <motion.div
            key="tunnel"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <Tunnel />
          </motion.div>
        )}
        {currentPosition === "kitroom" && (
          <motion.div
            key="kitroom"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <KitRoom />
          </motion.div>
        )}
        {currentPosition === "locker" && (
          <motion.div
            key="locker"
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "-100%" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <Locker />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game overlays */}
      <AnimatePresence>
        {activeOverlay === "payment" && <PaymentOverlay />}
        {activeOverlay === "jersey-detail" && <JerseyDetailOverlay />}
        {activeOverlay === "spike" && <SpikePeriodOverlay />}
        {activeOverlay === "email" && <EmailCaptureOverlay />}
        {activeOverlay === "auth" && <AuthOverlay />}
      </AnimatePresence>

      {/* Coming soon — locks game until opening match kickoff (driven by live spike event data) */}
      <AnimatePresence>
        {gameIsLocked && <ComingSoonOverlay />}
      </AnimatePresence>
    </div>
  );
}
