import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "../../lib/store";
import { useRegisterUser } from "@workspace/api-client-react";

export function EmailCaptureOverlay() {
  const { setOverlay, setPosition, setCurrentSpin } = useAppStore();
  const registerUser = useRegisterUser();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await registerUser.mutateAsync({ data: { email } });
      setOverlay(null);
      setCurrentSpin(null);
      setPosition("tunnel");
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-void/95 backdrop-blur flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm bg-concrete border border-ash/50 rounded-xl p-6">
        <h2 className="font-bebas text-4xl text-flare tracking-wide mb-2">WHERE TO SEND IT?</h2>
        <p className="font-grotesk text-sm text-ash mb-6">Enter your email to complete your claim and receive fulfillment instructions.</p>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input 
            type="email" 
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="h-14 bg-void border border-ash rounded px-4 font-mono text-flare focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
          />
          <button 
            type="submit"
            disabled={isSubmitting}
            className="h-14 bg-forest text-flare font-bebas text-xl tracking-widest rounded flex items-center justify-center disabled:opacity-50"
          >
            {isSubmitting ? "SAVING..." : "COMPLETE CLAIM"}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
