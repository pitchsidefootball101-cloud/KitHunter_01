import { useEffect, useRef } from "react";
import { useInitSession, useGetUserState } from "@workspace/api-client-react";
import { useAppStore } from "../lib/store";
import { Tunnel } from "../components/Tunnel";
import { KitRoom } from "../components/KitRoom";
import { Cabinet } from "../components/Cabinet";
import { PaymentOverlay } from "../components/overlays/PaymentOverlay";
import { JerseyDetailOverlay } from "../components/overlays/JerseyDetailOverlay";
import { SpikePeriodOverlay } from "../components/overlays/SpikePeriodOverlay";
import { EmailCaptureOverlay } from "../components/overlays/EmailCaptureOverlay";
import { AnimatePresence, motion } from "framer-motion";

export function GameContainer() {
  const { 
    sessionId, setSessionId, 
    setSessionXp, 
    currentPosition,
    activeOverlay
  } = useAppStore();

  const initSession = useInitSession();
  const initSessionRef = useRef(initSession);
  initSessionRef.current = initSession;

  const { data: userState, isSuccess: isUserLoaded } = useGetUserState({
    query: { enabled: !!sessionId } as any
  });

  useEffect(() => {
    document.documentElement.classList.add("dark");
    if (!sessionId) {
      initSessionRef.current.mutate({ data: {} }, {
        onSuccess: (data) => {
          setSessionId(data.session_id);
          setSessionXp(data.xp_balance);
        }
      });
    }
  }, [sessionId, setSessionId, setSessionXp]);

  useEffect(() => {
    if (userState?.xp_balance !== undefined) {
      setSessionXp(userState.xp_balance);
    }
  }, [userState, setSessionXp]);

  if (!sessionId) {
    return <div className="h-[100dvh] w-[390px] mx-auto bg-void flex items-center justify-center font-bebas text-bone text-2xl tracking-widest animate-pulse">LOADING...</div>;
  }

  return (
    <div className="h-[100dvh] w-full max-w-[390px] mx-auto bg-void relative overflow-hidden perspective-1000 flex flex-col">
      <AnimatePresence mode="wait">
        {currentPosition === "tunnel" && (
          <motion.div 
            key="tunnel"
            initial={{ opacity: 0, scale: 0.9, z: -100 }}
            animate={{ opacity: 1, scale: 1, z: 0 }}
            exit={{ opacity: 0, scale: 1.1, z: 100 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <Tunnel />
          </motion.div>
        )}
        {currentPosition === "kitroom" && (
          <motion.div 
            key="kitroom"
            initial={{ opacity: 0, scale: 0.8, z: -200 }}
            animate={{ opacity: 1, scale: 1, z: 0 }}
            exit={{ opacity: 0, scale: 1.1, z: 100 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <KitRoom />
          </motion.div>
        )}
        {currentPosition === "cabinet" && (
          <motion.div 
            key="cabinet"
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "-100%" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <Cabinet />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeOverlay === "payment" && <PaymentOverlay />}
        {activeOverlay === "jersey-detail" && <JerseyDetailOverlay />}
        {activeOverlay === "spike" && <SpikePeriodOverlay />}
        {activeOverlay === "email" && <EmailCaptureOverlay />}
      </AnimatePresence>
    </div>
  );
}
