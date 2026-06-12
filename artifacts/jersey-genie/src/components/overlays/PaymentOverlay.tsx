import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "../../lib/store";
import { formatMoney } from "../../lib/utils";

type Provider = {
  id: string;
  label: string;
  tag: string;
  envKey: string | null;
  color: string;
};

const PROVIDERS: Provider[] = [
  {
    id: "peach",
    label: "PEACH",
    tag: "Peach Payments",
    envKey: null,
    color: "text-orange-400 border-orange-400/30",
  },
  {
    id: "yoco",
    label: "YOCO",
    tag: "Yoco",
    envKey: null,
    color: "text-blue-400 border-blue-400/30",
  },
  {
    id: "stripe",
    label: "STRIPE",
    tag: "Stripe",
    envKey: null,
    color: "text-violet-400 border-violet-400/30",
  },
  {
    id: "payfast",
    label: "PAYFAST",
    tag: "PayFast",
    envKey: null,
    color: "text-green-400 border-green-400/30",
  },
];

export function PaymentOverlay() {
  const { setOverlay, paymentDetails, currentSpin } = useAppStore();
  const [selected, setSelected] = useState<string | null>(null);

  const handleProceed = () => {
    // When a provider is configured, this will redirect to its hosted checkout.
    // For now, advance to the email capture step to continue the dev/test flow.
    setOverlay("email");
  };

  if (!paymentDetails || !currentSpin) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-void/90 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-sm bg-concrete border border-ash rounded-lg overflow-hidden flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="p-5 border-b border-ash/30">
          <h2 className="font-bebas text-3xl tracking-widest text-flare">SECURE YOUR CLAIM</h2>
          <div className="flex justify-between items-end mt-1">
            <span className="font-grotesk text-xs text-ash">{currentSpin.participant.name}</span>
            <span className="font-bebas text-2xl text-gold">{formatMoney(paymentDetails.amount)}</span>
          </div>
        </div>

        {/* Provider grid */}
        <div className="p-5 flex flex-col gap-3">
          <p className="font-grotesk text-xs text-ash uppercase tracking-widest mb-1">
            Select payment method
          </p>

          <div className="grid grid-cols-2 gap-2">
            {PROVIDERS.map((p) => {
              const isActive = false; // flip to true when provider credentials are set
              const isSelected = selected === p.id;

              return (
                <button
                  key={p.id}
                  onClick={() => isActive && setSelected(p.id)}
                  disabled={!isActive}
                  className={`relative h-16 rounded border flex flex-col items-center justify-center gap-0.5 transition-all ${
                    isActive
                      ? isSelected
                        ? `${p.color} bg-white/5 scale-[1.02]`
                        : `border-ash/30 text-ash hover:border-ash/60`
                      : "border-ash/15 text-ash/30 cursor-not-allowed"
                  }`}
                >
                  <span className="font-bebas text-lg tracking-widest">{p.label}</span>
                  <span className="font-grotesk text-[9px] uppercase tracking-wider opacity-60">
                    {p.tag}
                  </span>
                  {!isActive && (
                    <span className="absolute top-1 right-1.5 font-mono text-[8px] text-ash/40 tracking-widest">
                      SOON
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-1 p-3 bg-void/50 border border-ash/15 rounded text-center">
            <p className="font-grotesk text-[10px] text-ash/60 leading-relaxed">
              Payment integrations are being activated.
              <br />
              Proceed below to complete your claim details.
            </p>
          </div>

          <button
            onClick={handleProceed}
            className="w-full h-13 mt-1 bg-gold text-void font-bebas text-xl tracking-widest rounded flex items-center justify-center h-12"
          >
            CONTINUE →
          </button>

          <button
            onClick={() => setOverlay(null)}
            className="w-full h-10 bg-transparent text-ash hover:text-flare font-bebas text-base tracking-widest rounded flex items-center justify-center transition-colors"
          >
            CANCEL
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
