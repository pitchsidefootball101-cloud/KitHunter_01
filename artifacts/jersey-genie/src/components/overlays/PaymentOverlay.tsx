import { motion } from "framer-motion";
import { useAppStore } from "../../lib/store";
import { formatMoney } from "../../lib/utils";

export function PaymentOverlay() {
  const { setOverlay, paymentDetails, currentSpin, setCurrentSpin } = useAppStore();

  const handleConfirm = () => {
    // In reality, this redirects to payment gateway
    // For now, we simulate success and check if email is needed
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
        <div className="p-6 border-b border-ash/30 text-center">
          <h2 className="font-bebas text-3xl tracking-widest text-flare mb-2">SECURE YOUR CLAIM</h2>
          <p className="font-grotesk text-sm text-ash">One claim. No undo.</p>
        </div>

        <div className="p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center pb-4 border-b border-ash/20">
            <span className="font-grotesk text-ash">Jersey</span>
            <span className="font-bebas text-xl text-flare">{currentSpin.participant.name}</span>
          </div>
          
          <div className="flex justify-between items-center pb-4 border-b border-ash/20">
            <span className="font-grotesk text-ash">Amount Due</span>
            <span className="font-bebas text-3xl text-gold">{formatMoney(paymentDetails.amount)}</span>
          </div>

          <button 
            onClick={handleConfirm}
            className="w-full h-14 mt-4 bg-gold text-void font-bebas text-2xl tracking-widest rounded flex items-center justify-center"
          >
            CONFIRM & PAY
          </button>
          
          <button 
            onClick={() => setOverlay(null)}
            className="w-full h-12 bg-transparent text-ash hover:text-flare font-bebas text-lg tracking-widest rounded flex items-center justify-center transition-colors"
          >
            CANCEL
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
