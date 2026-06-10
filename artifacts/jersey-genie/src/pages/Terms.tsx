import { useLocation } from "wouter";

const BUILD_DATE = "9 June 2026";

function TermsSection({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="font-bebas text-xl text-flare tracking-widest mb-3">
        {number}. {title}
      </h2>
      <div className="font-grotesk text-bone/80 text-sm leading-relaxed space-y-3">
        {children}
      </div>
    </section>
  );
}

export function Terms() {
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
        <span className="font-bebas text-gold tracking-widest text-lg">TERMS & CONDITIONS</span>
        <div className="w-16" />
      </header>

      <main className="max-w-2xl mx-auto px-5 py-10">
        {/* Draft notice */}
        <div className="border border-gold/40 bg-gold/5 rounded p-4 mb-10 font-grotesk text-sm">
          <div className="font-bebas text-gold tracking-wider mb-1">DRAFT DOCUMENT</div>
          <p className="text-bone/70">This document is a draft and subject to change.</p>
          <p className="text-bone/70">Last updated: {BUILD_DATE}</p>
        </div>

        <h1 className="font-bebas text-4xl text-gold tracking-widest mb-2">JERSEY GENIE</h1>
        <p className="font-bebas text-xl text-bone/60 tracking-widest mb-10">
          TERMS AND CONDITIONS OF PARTICIPATION
        </p>

        <TermsSection number="1" title="Definitions">
          <p>"Jersey Genie" means the platform operated by Lazy Dragon Fruit (Pty) Ltd.</p>
          <p>"Participant" means any person who accesses the Jersey Genie platform and engages with the spin mechanic.</p>
          <p>"Spin" means the randomised jersey selection event initiated by the Participant.</p>
          <p>"Claim" means the voluntary decision by a Participant to purchase a jersey at the revealed price following a Spin.</p>
          <p>"Prediction" means the Participant's voluntary nomination of a team to win the FIFA World Cup 2026.</p>
          <p>"XP" means experience points accumulated through platform participation. XP has no monetary value and is not redeemable for cash.</p>
          <p>"Spike Event" means a live-match period during which certain jersey price multipliers are temporarily elevated.</p>
          <p>"Pin" means a collectible digital or physical item that may apply trait effects to a Participant's session.</p>
          <p>[TBC — additional definitions to be added upon legal review]</p>
        </TermsSection>

        <TermsSection number="2" title="Campaign Duration and Eligibility">
          <p>The Jersey Genie campaign runs from [TBC — campaign start date] through to [TBC — campaign end date], aligned with the FIFA World Cup 2026 schedule.</p>
          <p>Participation is open to residents of South Africa aged 18 years and older.</p>
          <p>Participation requires acceptance of these Terms and Conditions in full.</p>
          <p>Jersey Genie reserves the right to modify, suspend, or terminate the campaign at any time with reasonable notice where possible.</p>
          <p>[TBC — additional eligibility conditions including KYC requirements if applicable]</p>
        </TermsSection>

        <TermsSection number="3" title="The Spin Mechanic — Nature of the Product">
          <p>The Spin mechanic and the transaction event (Claim) are distinct and separate actions.</p>
          <p>A Spin produces a jersey reveal and a price. No financial commitment is made at the point of Spin. The Participant views the result before deciding whether to transact.</p>
          <p>A Claim is a voluntary purchase decision made by the Participant after reviewing the revealed jersey and price. The Participant exercises free choice to proceed or to Respin.</p>
          <p>Jersey Genie is not a gambling platform. The Spin mechanic does not constitute a wager, a bet, or a game of chance in which the Participant risks money on an uncertain outcome. No financial commitment is made until the Participant actively chooses to Claim.</p>
          <p>The price revealed after a Spin is the actual price the Participant will pay if they choose to Claim. There are no hidden charges beyond the disclosed price.</p>
          <p>[TBC — legal review of mechanic classification in South African jurisdiction]</p>
        </TermsSection>

        <TermsSection number="4" title="Gambling Adjacency Disclaimer">
          <p>Jersey Genie is not a gambling product and is not regulated as such under the National Gambling Act 7 of 2004 or any other applicable South African gambling legislation.</p>
          <p>The Spin mechanic is a product discovery tool. It presents a randomised selection from available inventory at a corresponding price. The Participant bears no financial risk from a Spin event itself — they may Respin or exit at no cost.</p>
          <p>Jersey Genie does not operate a prize pool. No winnings are distributed. The refund offered through the Prediction feature is a conditional commercial rebate, not a prize or gambling payout.</p>
          <p>[TBC — formal legal opinion on gambling adjacency classification to be obtained and referenced here]</p>
        </TermsSection>

        <TermsSection number="5" title="Refund Policy and Prediction Feature">
          <p>Participants who claim a jersey may optionally nominate the corresponding team as their World Cup 2026 prediction.</p>
          <p>If a Participant's predicted team wins the FIFA World Cup 2026 Final, Jersey Genie will issue a refund equal to the purchase price paid for the relevant jersey.</p>
          <p>Refund eligibility is subject to the following conditions:</p>
          <p>— One refund per customer account per verified email address. Duplicate accounts will be disqualified.</p>
          <p>— The jersey associated with the prediction must have been paid for in full prior to the team's last-16 fixture.</p>
          <p>— The Participant's account must remain in good standing (no fraud, chargebacks, or Terms violations) at the time of the final.</p>
          <p>— Refunds will be processed within [TBC] business days of the FIFA World Cup 2026 Final result being confirmed.</p>
          <p>— The refund will be issued via the original payment method where technically possible. Alternative refund arrangements will be communicated where this is not possible.</p>
          <p>[TBC — full refund terms including dispute resolution process]</p>
        </TermsSection>

        <TermsSection number="6" title="Pricing">
          <p>All prices are displayed in South African Rand (ZAR) inclusive of VAT.</p>
          <p>Prices are dynamically calculated at the point of each Spin and are valid only for that Spin event. Prices may vary between Spins due to band weighting, Spike Event multipliers, and tournament phase adjustments.</p>
          <p>The Participant is shown the full price before committing to a Claim. No additional fees are charged at checkout beyond the displayed price.</p>
          <p>[TBC — delivery fees, if applicable, to be disclosed here]</p>
        </TermsSection>

        <TermsSection number="7" title="Jerseys — Authenticity and Fulfilment">
          <p>All jerseys available on Jersey Genie are [TBC — licensed / official / replica — classification to be confirmed with supplier partners].</p>
          <p>Jersey Genie sources jerseys through licensed supplier partners. Details of supplier partnerships are disclosed on the Partners page.</p>
          <p>Delivery is to South African addresses only at launch. [TBC — international shipping timeline]</p>
          <p>Estimated delivery timeframes: [TBC — to be confirmed with fulfilment partner]</p>
          <p>Jersey Genie is not responsible for delays caused by third-party logistics providers beyond reasonable control.</p>
          <p>[TBC — returns and exchanges policy]</p>
        </TermsSection>

        <TermsSection number="8" title="XP and Digital Pins">
          <p>XP is a participation reward. It has no monetary value and cannot be converted to cash, credit, or any other form of currency.</p>
          <p>Digital Pins purchased with XP are cosmetic and functional items within the Jersey Genie platform only. They confer session-level trait effects as described. They have no value outside the platform.</p>
          <p>Real Pins earned through partner activations are non-transferable and linked to the account that earned them.</p>
          <p>Jersey Genie reserves the right to adjust XP earn rates, Pin effects, and platform economy parameters at any time.</p>
          <p>[TBC — consequences of account termination on XP balance and Pin inventory]</p>
        </TermsSection>

        <TermsSection number="9" title="Charity Distribution">
          <p>[TBC — charity distribution note: backend allocation structure. Details to be published separately.]</p>
        </TermsSection>

        <TermsSection number="10" title="User Conduct and Account Integrity">
          <p>Participants may not create multiple accounts to circumvent the one-refund-per-customer rule or for any other reason.</p>
          <p>Automated access, scraping, or programmatic Spin triggering is prohibited.</p>
          <p>Jersey Genie reserves the right to suspend or terminate accounts found to be in violation of these Terms without prior notice.</p>
          <p>[TBC — full prohibited conduct list]</p>
        </TermsSection>

        <TermsSection number="11" title="Intellectual Property">
          <p>Jersey Genie and all associated branding, copy, and platform design are the property of Lazy Dragon Fruit (Pty) Ltd.</p>
          <p>FIFA, World Cup, and team names and marks are the property of their respective owners. Jersey Genie operates under licensed arrangements with kit suppliers and makes no claim to FIFA IP.</p>
          <p>[TBC — full IP licensing schedule]</p>
        </TermsSection>

        <TermsSection number="12" title="Privacy and Data">
          <p>[TBC — full POPIA-compliant privacy notice to be published as a separate document and linked here]</p>
          <p>Jersey Genie collects participant email addresses, spin activity, claim history, and session data for the purposes of order fulfilment, platform operation, and fraud prevention.</p>
          <p>Data is not sold to third parties. Partner data sharing arrangements are limited to fulfilment operations.</p>
        </TermsSection>

        <TermsSection number="13" title="Jurisdiction and Governing Law">
          <p>These Terms and Conditions are governed by the laws of the Republic of South Africa.</p>
          <p>Any disputes arising from participation in Jersey Genie shall be subject to the exclusive jurisdiction of the courts of South Africa.</p>
          <p>[TBC — dispute resolution mechanism, arbitration clause if applicable]</p>
        </TermsSection>

        <TermsSection number="14" title="Amendments">
          <p>Jersey Genie reserves the right to update these Terms and Conditions at any time. Participants will be notified of material changes via the platform. Continued participation following notification constitutes acceptance of the updated Terms.</p>
          <p>The current version of these Terms is always available at [TBC — canonical URL].</p>
        </TermsSection>

        <div className="border-t border-ash/30 pt-8 text-center">
          <p className="font-grotesk text-ash text-xs">
            Jersey Genie — Lazy Dragon Fruit (Pty) Ltd — {BUILD_DATE}
          </p>
          <p className="font-grotesk text-ash/50 text-xs mt-1">
            This document is a draft. All [TBC] markers indicate sections pending finalisation.
          </p>
        </div>
      </main>
    </div>
  );
}
