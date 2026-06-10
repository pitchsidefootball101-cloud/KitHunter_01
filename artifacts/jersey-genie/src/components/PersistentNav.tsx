import { useLocation } from "wouter";
import { Info, FileText, Handshake } from "lucide-react";

export function PersistentNav() {
  const [, navigate] = useLocation();

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => navigate("/how-it-works")}
        title="How It Works"
        className="w-8 h-8 flex items-center justify-center rounded text-ash hover:text-flare transition-colors"
      >
        <Info size={16} strokeWidth={1.5} />
      </button>
      <button
        onClick={() => navigate("/terms")}
        title="Terms & Conditions"
        className="w-8 h-8 flex items-center justify-center rounded text-ash hover:text-flare transition-colors"
      >
        <FileText size={16} strokeWidth={1.5} />
      </button>
      <button
        onClick={() => navigate("/partners")}
        title="Partners"
        className="w-8 h-8 flex items-center justify-center rounded text-ash hover:text-flare transition-colors"
      >
        <Handshake size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
}
