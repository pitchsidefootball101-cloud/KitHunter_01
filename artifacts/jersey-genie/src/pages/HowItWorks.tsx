import { useLocation } from "wouter";

function Diagram({ children }: { children: React.ReactNode }) {
  return (
    <pre className="font-mono text-xs text-ash bg-void/80 border border-ash/30 rounded p-4 overflow-x-auto leading-relaxed">
      {children}
    </pre>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-12">
      <h2 className="font-bebas text-2xl text-gold tracking-widest mb-4 border-b border-ash/30 pb-2">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Callout({ label, description }: { label: string; description: string }) {
  return (
    <div className="flex gap-3 mb-3">
      <div className="shrink-0 w-6 h-6 rounded-full border border-gold/60 flex items-center justify-center">
        <span className="text-gold font-mono text-xs">→</span>
      </div>
      <div>
        <span className="font-bebas text-flare tracking-wider text-sm">{label}</span>
        <span className="font-grotesk text-ash text-sm"> — {description}</span>
      </div>
    </div>
  );
}

export function HowItWorks() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-void text-bone">
      {/* Header bar */}
      <header className="sticky top-0 z-50 h-[56px] bg-void border-b border-ash/30 flex items-center justify-between px-4">
        <button
          onClick={() => navigate("/")}
          className="font-bebas text-lg text-ash hover:text-flare transition-colors tracking-widest"
        >
          ← BACK
        </button>
        <span className="font-bebas text-gold tracking-widest text-lg">HOW IT WORKS</span>
        <div className="w-16" />
      </header>

      <main className="max-w-2xl mx-auto px-5 py-10">
        <Section title="1. The Tunnel">
          <p className="font-grotesk text-bone/80 mb-4 leading-relaxed">
            When you arrive, you enter the Tunnel — the starting position of the experience. Everything visible here is informational except the central portal and the CTA at the bottom.
          </p>
          <Diagram>{`┌─────────────────────────────┐
│  [XP ◆ 000]         [🔔]   │  ← XP counter | Spike alert
├─────────────────────────────┤
│  ┌──────────┐  [    ]  [  ]│
│  │          │  EMPTY   LOCK│  ← Left: your claims
│  │  ENTER   │              │     Right: locked slots
│  │  KIT ROOM│              │
│  │          │              │
│  └──────────┘              │
│                             │
│  ┌────────── SPIN NOW ─────┐│
└─────────────────────────────┘`}</Diagram>
          <div className="mt-4 space-y-1">
            <Callout label="XP Counter" description="Accumulated experience points. Earned on every spin." />
            <Callout label="Bell Icon" description="Lights up when a Spike Event is active — a live match increasing certain jersey prices temporarily." />
            <Callout label="Left wall slots" description="Your claimed jerseys appear here after purchase. Tap to view claim detail." />
            <Callout label="Right wall slots" description="Dark slots. Populate with vintage/classic jerseys as stock becomes available." />
            <Callout label="Central portal" description="The entrance to the Kit Room. Tap to proceed to the spin screen." />
            <Callout label="SPIN NOW button" description="Shortcut — takes you directly to the Kit Room spin screen." />
          </div>
        </Section>

        <Section title="2. The Kit Room">
          <p className="font-grotesk text-bone/80 mb-4 leading-relaxed">
            The Kit Room is where you pull a jersey. The rack in the background represents available stock. The primary action is a physical gesture — swipe up on the jersey card to pull it from the rack.
          </p>
          <Diagram>{`┌─────────────────────────────┐
│  [blurred jersey rack]      │  ← Background: visual stock
│                             │
│     ┌───────────────┐       │
│     │               │       │
│     │   PULL UP     │  ← Drag upward to trigger spin
│     │               │
│     └───────────────┘       │
│                             │
│  Swipe up to pull a jersey  │
├─────────────────────────────┤
│  ← BACK        STORE →      │
└─────────────────────────────┘`}</Diagram>
          <div className="mt-4 space-y-1">
            <Callout label="Jersey card" description="Drag it upward to pull — or tap it. The gesture mimics taking a jersey off a rack." />
            <Callout label="Rack background" description="Blurred jersey shapes. Visual context only, not interactive." />
            <Callout label="BACK" description="Returns you to the Tunnel without spinning." />
            <Callout label="STORE →" description="Takes you to the Locker view where you can browse classic jerseys directly." />
          </div>
        </Section>

        <Section title="3. The Reveal">
          <p className="font-grotesk text-bone/80 mb-4 leading-relaxed">
            After the pull, a dossier panel slides up from the bottom. It shows you exactly which jersey you landed on and the price calculated for that pull.
          </p>
          <Diagram>{`┌─────────────────────────────┐
│  [blurred rack]             │
│                             │
├─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┤
│  [FLAG]                     │
│  ARGENTINA          BAND 1  │
│                             │
│       R 1 , 2 0 0           │  ← Final price in ZAR
│       BASE × 1.2x = FINAL   │  ← Price calculation
│                             │
│  [  RESPIN  ]  [  CLAIM  ]  │
└─────────────────────────────┘`}</Diagram>
          <div className="mt-4 space-y-1">
            <Callout label="Team name + Band" description="The jersey you pulled. Band indicates the price tier (1 = Favourite, 4 = Outsider)." />
            <Callout label="Final price (ZAR)" description="The price you would pay if you claim this jersey right now." />
            <Callout label="BASE × [multiplier]x = FINAL" description="Price transparency: the base price from the band, multiplied by a live match multiplier (default 1.0x, elevated during Spike Events)." />
          </div>
        </Section>

        <Section title="4. Respin vs Claim">
          <p className="font-grotesk text-bone/80 mb-4 leading-relaxed">
            After the reveal, you have two choices. These are mutually exclusive — once you claim, the spin is locked.
          </p>
          <div className="space-y-1">
            <Callout label="RESPIN" description="Discard this result and immediately pull another jersey from the rack. You keep your XP from the previous spin. You can respin as many times as you like." />
            <Callout label="CLAIM" description="Commit to this jersey at this price. Initiates the payment flow. This action is permanent — you cannot unclaim a jersey after payment is initiated." />
          </div>
          <p className="font-grotesk text-ash text-sm mt-4 leading-relaxed border-l-2 border-ash/30 pl-3">
            Important: spinning does not constitute a purchase. You only transact if you choose to claim. The price is revealed before you decide.
          </p>
        </Section>

        <Section title="5. The Prediction">
          <p className="font-grotesk text-bone/80 mb-4 leading-relaxed">
            When you claim a jersey, you have the option to set that team as your tournament prediction. This is separate from the purchase and costs nothing additional.
          </p>
          <div className="space-y-1">
            <Callout label="Set as prediction" description="Declares this team as your pick to win the World Cup. One active prediction per account." />
            <Callout label="Refund condition" description="If your predicted team wins the tournament, you receive a full refund of the jersey purchase price. The refund is triggered automatically after the final whistle." />
            <Callout label="One per customer" description="Refund eligibility applies to one jersey per verified email address. Predictions can be updated before the team's next match." />
          </div>
        </Section>

        <Section title="6. The Locker">
          <p className="font-grotesk text-bone/80 mb-4 leading-relaxed">
            The Locker is your personal space — a changing room locker that holds your collection. At launch, it is locked. The space is visible and your XP is accumulating now.
          </p>
          <Diagram>{`┌─────────────────────────────┐
│  ┌───────────────┐  ┌─────┐ │
│  │ ◀  [JERSEY] ▶ │  │BOOT │ │  ← Jersey rack (scrollable)
│  │               │  ├─────┤ │    Right: locker shelves
│  │ [vintage /    │  │◆ PIN│ │  ← Digital Pins (XP)
│  │  national]    │  ├─────┤ │
│  │               │  │★ PIN│ │  ← Real Pins (partner earned)
│  └───────────────┘  └─────┘ │
│                             │
│  ┌──────────────────────┐  │
│  │  UNLOCKS WHEN YOU'RE │  │
│  │  READY. KEEP SPINNING│  │
│  └──────────────────────┘  │
└─────────────────────────────┘`}</Diagram>
          <div className="space-y-1">
            <Callout label="Jersey rack" description="Vintage national jerseys, browsable directly without spinning. Pricing TBC." />
            <Callout label="Digital Pins (◆)" description="Purchasable with XP. Each pin applies a trait effect — e.g. a price reduction on jerseys from a specific region." />
            <Callout label="Real Pins (★)" description="Earned by scanning QR codes at partner events. Applied automatically to your locker." />
            <Callout label="Locked at launch" description="The Locker is visible but locked during Loop 1. Your XP is accumulating and carries forward when it opens." />
          </div>
        </Section>

        <div className="border-t border-ash/30 pt-8 text-center">
          <p className="font-grotesk text-ash text-sm">
            Any questions?{" "}
            <span className="text-bone">[CONTACT TBC]</span>
          </p>
        </div>
      </main>
    </div>
  );
}
