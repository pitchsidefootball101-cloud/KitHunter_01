import { useLocation } from "wouter";

function PartnerCard({ name, type, tbc = false }: { name: string; type: string; tbc?: boolean }) {
  return (
    <div className="border border-ash/30 rounded-lg p-5 flex gap-4 items-start bg-concrete/30">
      {/* Logo placeholder */}
      <div className="w-16 h-16 shrink-0 bg-ash/20 border border-ash/30 rounded flex items-center justify-center">
        <span className="font-grotesk text-ash text-[10px] text-center leading-tight px-1">
          {tbc ? "LOGO\nTBC" : name.substring(0, 2).toUpperCase()}
        </span>
      </div>
      <div>
        <div className="font-bebas text-flare text-lg tracking-wide">
          {tbc ? "PARTNER TBC" : name}
        </div>
        <div className="font-grotesk text-ash text-sm mt-1">{type}</div>
      </div>
    </div>
  );
}

function FlowNode({ label, description }: { label: string; description: string }) {
  return (
    <div className="flex-1 border border-ash/30 rounded-lg p-4 bg-concrete/30 text-center min-w-0">
      <div className="font-bebas text-gold tracking-widest text-lg mb-1">{label}</div>
      <div className="font-grotesk text-ash text-xs leading-relaxed">{description}</div>
    </div>
  );
}

export function Partners() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-void text-bone">
      <header className="sticky top-0 z-50 h-[56px] bg-void border-b border-ash/30 flex items-center justify-between px-4">
        <button
          onClick={() => navigate("/")}
          className="font-bebas text-lg text-ash hover:text-flare transition-colors tracking-widest"
        >
          ← BACK
        </button>
        <span className="font-bebas text-gold tracking-widest text-lg">PARTNERS</span>
        <div className="w-16" />
      </header>

      <main className="max-w-2xl mx-auto px-5 py-10">
        <div className="mb-8">
          <p className="font-grotesk text-bone/70 text-sm leading-relaxed">
            Jersey Genie is built on a supply chain of licensed partners. Here's how it works.
          </p>
        </div>

        {/* Partner listing */}
        <section className="mb-12">
          <h2 className="font-bebas text-2xl text-gold tracking-widest mb-6 border-b border-ash/30 pb-2">
            JERSEY SUPPLIERS
          </h2>
          <div className="space-y-4">
            <PartnerCard tbc name="" type="Licensed kit supplier — jersey supply and fulfilment" />
            <PartnerCard tbc name="" type="Licensed kit supplier — jersey supply and fulfilment" />
          </div>
          <p className="font-grotesk text-ash/60 text-xs mt-4">
            Supplier relationships confirmed as partnerships are formalised. Kit suppliers include manufacturers across Adidas, Nike, Puma, and Kappa licensed ranges.
          </p>
        </section>

        {/* Supply chain diagram */}
        <section className="mb-12">
          <h2 className="font-bebas text-2xl text-gold tracking-widest mb-6 border-b border-ash/30 pb-2">
            HOW YOUR JERSEY GETS TO YOU
          </h2>

          {/* Desktop/wider flow */}
          <div className="hidden sm:flex items-center gap-3">
            <FlowNode
              label="SUPPLIER"
              description="Licensed kit suppliers — Adidas, Nike, Puma, Kappa"
            />
            <div className="shrink-0 flex flex-col items-center gap-1">
              <div className="w-8 h-[2px] bg-gold/40" />
              <span className="text-gold font-bebas text-sm">→</span>
            </div>
            <FlowNode
              label="JERSEY GENIE"
              description="Order processing and fulfillment coordination"
            />
            <div className="shrink-0 flex flex-col items-center gap-1">
              <div className="w-8 h-[2px] bg-gold/40" />
              <span className="text-gold font-bebas text-sm">→</span>
            </div>
            <FlowNode
              label="YOU"
              description="Delivery to your door"
            />
          </div>

          {/* Mobile stacked flow */}
          <div className="sm:hidden flex flex-col gap-3">
            <FlowNode
              label="SUPPLIER"
              description="Licensed kit suppliers — Adidas, Nike, Puma, Kappa"
            />
            <div className="flex justify-center">
              <span className="text-gold font-bebas text-2xl">↓</span>
            </div>
            <FlowNode
              label="JERSEY GENIE"
              description="Order processing and fulfillment coordination"
            />
            <div className="flex justify-center">
              <span className="text-gold font-bebas text-2xl">↓</span>
            </div>
            <FlowNode
              label="YOU"
              description="Delivery to your door"
            />
          </div>

          <p className="font-grotesk text-ash/60 text-xs mt-4 leading-relaxed">
            All jerseys ship directly from our fulfilment partner to your address. Delivery times will be published once our logistics arrangement is confirmed.
          </p>
        </section>

        {/* Pin partners (future) */}
        <section className="mb-12">
          <h2 className="font-bebas text-2xl text-gold tracking-widest mb-4 border-b border-ash/30 pb-2">
            PIN ACTIVATION PARTNERS
          </h2>
          <p className="font-grotesk text-bone/70 text-sm leading-relaxed mb-4">
            Real Pins are earned by scanning QR codes at partner events and locations. Pin partners will be listed here as activations are confirmed.
          </p>
          <div className="border border-dashed border-ash/30 rounded-lg p-6 text-center">
            <div className="font-bebas text-ash tracking-widest text-lg">PARTNER ACTIVATIONS</div>
            <div className="font-grotesk text-ash/50 text-sm mt-1">Coming soon — partnerships in discussion</div>
          </div>
        </section>

        <div className="border-t border-ash/30 pt-6">
          <p className="font-grotesk text-ash/50 text-xs">
            Technical infrastructure partners — hosting, payments, database — are not listed here.
          </p>
        </div>
      </main>
    </div>
  );
}
