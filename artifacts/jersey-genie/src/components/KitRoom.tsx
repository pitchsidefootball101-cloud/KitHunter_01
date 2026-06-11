import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../lib/store";
import { useCreateSpin, useUpdateSpin, useInitiateClaim } from "@workspace/api-client-react";
import { formatMoney } from "../lib/utils";
import { HeaderBar } from "./HeaderBar";

export function KitRoom() {
  const { setPosition, currentSpin, setCurrentSpin, setOverlay, setPaymentDetails } =
    useAppStore();

  const createSpin = useCreateSpin();
  const updateSpin = useUpdateSpin();
  const initiateClaim = useInitiateClaim();

  const [isPulling, setIsPulling] = useState(false);

  const goBack = () => {
    setCurrentSpin(null);
    setOverlay(null);
    setPosition("tunnel");
  };

  const goLocker = () => {
    setCurrentSpin(null);
    setOverlay(null);
    setPosition("locker");
  };

  const handlePull = async () => {
    if (isPulling) return;
    setIsPulling(true);
    try {
      const result = await createSpin.mutateAsync({
        data: { timestamp: new Date().toISOString() },
      });
      setCurrentSpin(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsPulling(false);
    }
  };

  const handleRespin = async () => {
    if (!currentSpin) return;
    updateSpin.mutate({ spinId: currentSpin.spin_id, data: { outcome: "RESPUN" } });
    setCurrentSpin(null);
    handlePull();
  };

  const handleClaim = async () => {
    if (!currentSpin) return;
    try {
      const claimRes = await initiateClaim.mutateAsync({
        data: {
          spin_id: currentSpin.spin_id,
          participant_id: currentSpin.participant.id,
          price: currentSpin.price,
          set_as_prediction: false,
        },
      });
      if (claimRes.payment_details) {
        setPaymentDetails(claimRes.payment_details);
        setOverlay("payment");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full h-full flex flex-col relative text-bone overflow-hidden">
      <HeaderBar />

      {/* Visual Rack (background) */}
      <div className="absolute inset-0 flex items-center justify-center perspective-1000">
        <div className="w-full h-[300px] border-y border-ash/30 bg-concrete/20 flex items-center overflow-hidden transform rotate-y-[-10deg] origin-right">
          <div className="flex gap-4 px-8 opacity-30 blur-[2px] pointer-events-none">
            {[28, 7, 14, 3, 10, 9].map((num, i) => (
              <div
                key={i}
                className="w-24 h-40 bg-void border border-ash/50 rounded flex items-center justify-center font-bebas text-4xl text-ash"
              >
                {num}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Interaction Area */}
      <div className="flex-1 relative z-10 flex flex-col">
        {!currentSpin ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-8">
            <motion.div
              drag="y"
              dragConstraints={{ top: -100, bottom: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.y < -50) handlePull();
              }}
              whileTap={{ scale: 0.95 }}
              animate={isPulling ? { y: -200, opacity: 0 } : { y: 0, opacity: 1 }}
              className="w-48 h-64 bg-forest border border-flare/20 shadow-2xl flex items-center justify-center rounded cursor-grab active:cursor-grabbing"
            >
              <div className="font-bebas text-3xl tracking-widest text-flare">
                {isPulling ? "..." : "PULL UP"}
              </div>
            </motion.div>
            <div className="font-grotesk text-sm text-ash uppercase tracking-widest">
              Swipe up to pull a jersey
            </div>
          </div>
        ) : (
          <div className="flex-1" />
        )}
      </div>

      {/* Bottom Sheet Reveal */}
      <AnimatePresence>
        {currentSpin && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute bottom-[72px] left-0 right-0 h-[65dvh] bg-concrete border-t border-gold shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-20 flex flex-col rounded-t-2xl px-4 pt-6 pb-4"
          >
            <div className="flex-1 flex flex-col items-center text-center">
              <div className="w-24 h-24 mb-4 rounded-full overflow-hidden border-2 border-ash/50">
                <img
                  src={
                    currentSpin.participant.flag_asset ||
                    "https://placehold.co/100x100/1C1C1C/E8E4DC?text=FLAG"
                  }
                  alt="Flag"
                  className="w-full h-full object-cover"
                />
              </div>
              <h2 className="font-bebas text-5xl tracking-wide mb-1 text-flare">
                {currentSpin.participant.name}
              </h2>
              <div className="font-mono text-sm text-gold mb-6 tracking-tight">
                BAND {currentSpin.participant.band}
              </div>
              <div className="font-bebas text-6xl text-gold tracking-wider mb-2">
                {formatMoney(currentSpin.price)}
              </div>
              <div className="font-mono text-xs text-ash">
                BASE × {currentSpin.multiplier_applied}x = FINAL
              </div>
            </div>
            <div className="flex gap-3 w-full shrink-0">
              <button
                onClick={handleRespin}
                className="flex-1 h-14 bg-forest text-flare font-bebas text-xl rounded flex items-center justify-center tracking-widest"
              >
                RESPIN
              </button>
              <button
                onClick={handleClaim}
                className="w-[100px] h-14 border border-gold text-gold font-bebas text-xl rounded flex items-center justify-center tracking-widest"
              >
                CLAIM
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Nav */}
      <div className="h-[72px] shrink-0 border-t border-ash/30 flex items-center justify-between px-6 z-30 bg-void">
        <button
          onClick={goBack}
          className="font-bebas text-lg text-ash hover:text-flare transition-colors tracking-widest"
        >
          ← BACK
        </button>
        <button
          onClick={goLocker}
          className="font-bebas text-lg text-gold hover:text-flare transition-colors tracking-widest"
        >
          LOCKER →
        </button>
      </div>
    </div>
  );
}
