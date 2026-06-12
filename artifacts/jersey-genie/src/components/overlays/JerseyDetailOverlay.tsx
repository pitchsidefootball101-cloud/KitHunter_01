import { motion } from "framer-motion";
import { useAppStore } from "../../lib/store";
import { useGetClaim } from "@workspace/api-client-react";
import { getFlagUrl } from "../../lib/utils";

export function JerseyDetailOverlay() {
  const { setOverlay, selectedClaimId } = useAppStore();
  
  const { data: claimDetail, isLoading } = useGetClaim(selectedClaimId || "", {
    query: { enabled: !!selectedClaimId } as any
  });

  if (!selectedClaimId) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-void/95 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm flex flex-col h-[80dvh]">
        <div className="flex justify-end mb-4">
          <button 
            onClick={() => setOverlay(null)}
            className="w-10 h-10 rounded-full bg-concrete flex items-center justify-center text-ash hover:text-flare border border-ash/50"
          >
            ✕
          </button>
        </div>

        {isLoading || !claimDetail ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="animate-pulse text-gold font-mono">LOADING...</div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center bg-concrete/50 border border-ash/30 rounded-xl p-6 overflow-y-auto">
            <img 
              src={getFlagUrl(claimDetail.participant, 160)}
              alt={`${claimDetail.participant.name} flag`}
              className="w-32 h-32 rounded-full border-4 border-gold/30 mb-6 object-cover"
            />
            <h2 className="font-bebas text-5xl text-flare mb-2 text-center">{claimDetail.participant.name}</h2>
            <div className="inline-block px-3 py-1 bg-gold/10 text-gold border border-gold/30 rounded font-mono text-sm mb-8">
              {claimDetail.payment_status}
            </div>

            <div className="w-full space-y-4">
              <div className="bg-void p-4 rounded border border-ash/50">
                <div className="font-grotesk text-xs text-ash mb-1 uppercase tracking-wider">Prediction Status</div>
                <div className="font-bebas text-2xl text-flare">
                  {claimDetail.prediction_active ? "ACTIVE" : "INACTIVE"}
                </div>
              </div>
              
              <div className="bg-void p-4 rounded border border-ash/50">
                <div className="font-grotesk text-xs text-ash mb-1 uppercase tracking-wider">Refund Eligibility</div>
                <div className="font-bebas text-2xl text-flare">
                  {claimDetail.refund_eligible ? "ELIGIBLE" : "LOCKED"}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
