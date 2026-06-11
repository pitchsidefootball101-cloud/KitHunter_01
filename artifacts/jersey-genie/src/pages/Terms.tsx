import { useLocation } from "wouter";

const BUILD_DATE = "11 June 2026";
const VERSION = "1.2";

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

function SubSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <h3 className="font-bebas text-base text-ash tracking-wider mb-2">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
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
          <div className="font-bebas text-gold tracking-wider mb-1">DRAFT STATUS</div>
          <p className="text-bone/70">
            This document reflects confirmed campaign mechanics and legal considerations as of {BUILD_DATE}. Sections marked [TBC] require confirmation before publication. This document must be reviewed by a qualified legal professional before going live. CGSO alignment to be verified independently.
          </p>
          <p className="text-bone/50 mt-2">Version {VERSION} — Subject to Legal Review</p>
        </div>

        <h1 className="font-bebas text-4xl text-gold tracking-widest mb-1">KIT HUNTER</h1>
        <p className="font-bebas text-xl text-bone/60 tracking-widest mb-1">
          TERMS & CONDITIONS
        </p>
        <p className="font-grotesk text-ash text-xs mb-10">FIFA World Cup 2026 Promotional Campaign — PitchSide Football</p>

        <TermsSection number="1" title="Acceptance of Terms">
          <p>
            By accessing or using the Kit Hunter micro-site ("the Site"), participating in any spin event, or completing a purchase, you ("the User") agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to these Terms, do not use the Site.
          </p>
          <p>
            These Terms constitute the entire agreement between the User and PitchSide Football ("the Operator") regarding the Kit Hunter promotional campaign. These Terms are subject to change as the product develops. Users will be notified of material changes in a timely and appropriate manner. Continued use of the Site following notification constitutes acceptance of the revised Terms.
          </p>
        </TermsSection>

        <TermsSection number="2" title="Campaign Overview">
          <p>Kit Hunter is a promotional retail micro-site operated by PitchSide Football in connection with the FIFA World Cup 2026. The Site allows users to:</p>
          <ul className="list-disc pl-5 space-y-1 mt-2">
            <li>Discover a randomised price for a licensed football jersey via a spin mechanic</li>
            <li>Select and purchase a jersey at the revealed price</li>
            <li>Optionally back a national team to win the 2026 FIFA World Cup tournament</li>
            <li>Receive a full refund of the purchase price if their selected team wins the tournament</li>
          </ul>
          <p>
            The spin mechanic is a price discovery and product presentation tool. It is not a wager, a bet, or a game of chance in the legal or regulatory sense. No financial commitment is made at the point of spinning. The User retains full discretion to accept or decline any revealed price before any transaction occurs.
          </p>
        </TermsSection>

        <TermsSection number="3" title="Campaign Duration & Eligibility Window">
          <SubSection title="Promotional period">
            <p>
              The Kit Hunter campaign operates from 11 June 2026. The campaign is earmarked to close at the commencement of the Round of 16 stage of the 2026 FIFA World Cup (exact closing date subject to FIFA schedule confirmation). The Operator reserves the right to extend or close the campaign window with timely and appropriate communication to users.
            </p>
          </SubSection>
          <SubSection title="Purchase eligibility">
            <p>
              Purchases completed within the promotional period are eligible for the refund condition described in Section 6. Purchases made after the promotional period closes are ineligible for refund consideration under this promotion, regardless of outcome.
            </p>
          </SubSection>
          <SubSection title="Spin availability">
            <p>
              The spin mechanic remains available until the promotional period close. Spins completed after the period close do not generate claimable prices.
            </p>
          </SubSection>
          <SubSection title="Geographic eligibility">
            <p>
              This promotion is primarily directed at the South African market. Users outside South Africa may access the Site but are responsible for ensuring that participation complies with the laws of their jurisdiction. The Operator makes no representation that the Site is appropriate or lawful for use outside South Africa.
            </p>
          </SubSection>
          <SubSection title="Age eligibility">
            <p>
              Users must be 18 years of age or older to participate. By using the Site, the User confirms they meet this requirement. The Operator does not currently implement automated age verification. The Operator accepts no liability arising from use of the Site by persons under 18 where the User has misrepresented their age.
            </p>
          </SubSection>
        </TermsSection>

        <TermsSection number="4" title="Legal Classification — Not Gambling">
          <SubSection title="4.1 Applicable legislation">
            <p>These Terms are drafted with reference to the following South African legislation:</p>
            <ul className="list-disc pl-5 mt-1 space-y-1">
              <li><strong className="text-bone">National Gambling Act 7 of 2004</strong></li>
              <li><strong className="text-bone">Consumer Protection Act 68 of 2008</strong></li>
            </ul>
          </SubSection>
          <SubSection title="4.2 Definition of gambling">
            <p>
              For the purposes of these Terms, gambling is defined as the wagering of money or something of value on an event with an uncertain outcome, with the primary intent of winning additional money or material goods, where the outcome is determined wholly or substantially by chance, and where the stake is placed at risk of loss at the time of participation.
            </p>
          </SubSection>
          <SubSection title="4.3 This activity is not gambling">
            <p>Kit Hunter does not constitute gambling as defined above or as regulated under the National Gambling Act 7 of 2004 for the following reasons:</p>
            <ul className="list-disc pl-5 mt-1 space-y-1">
              <li>No money is staked, wagered, or placed at risk at the point of spinning</li>
              <li>The spin mechanic produces a price offer only — it does not determine a financial outcome</li>
              <li>The User makes a free and informed commercial decision to purchase or not purchase after the price is revealed</li>
              <li>The purchase is a straightforward retail transaction for a physical product at a known, fixed, pre-confirmed price</li>
              <li>No bet or wager is placed or accepted at any point on this Site</li>
              <li>The Operator does not accept bets or wagers and is not a gambling operator</li>
            </ul>
          </SubSection>
          <SubSection title="4.4 Separation of mechanic and transaction">
            <p><strong className="text-bone">Spin event:</strong> Free, non-binding, produces a price offer only. No money changes hands.</p>
            <p><strong className="text-bone">Purchase transaction:</strong> Initiated only on explicit User confirmation, at a known fixed price, for a specified physical product. This is a retail purchase, not a gamble.</p>
            <p>
              The User's decision to purchase is made with full knowledge of the price before any payment is initiated. The Operator accepts no liability for social, psychological, or financial consequences arising from the User's personal interpretation of the mechanic.
            </p>
          </SubSection>
          <SubSection title="4.5 XP and Digital Pins — no monetary exchange">
            <p>
              XP (in-game currency) and Digital Pins may not be purchased with real money under any circumstances. No monetary exchange is available or permitted for XP or Digital Pins. This restriction exists to ensure the product does not constitute a pay-to-win or gambling-adjacent mechanic. Any future feature that would enable direct monetary purchase of XP or Digital Pins would require a fundamental review of this legal classification and will not be implemented without appropriate legal assessment.
            </p>
          </SubSection>
          <SubSection title="4.6 Randomisation and weighting">
            <p>
              The system uses a weighted randomisation model to determine which jersey and price are presented on each spin. Weighting is applied at a systemic level. No individual spin result is manually determined. The Operator reserves the right to adjust weighting parameters at any time.
            </p>
            <p>The User acknowledges that:</p>
            <ul className="list-disc pl-5 mt-1 space-y-1">
              <li>Repeated spinning does not guarantee any specific jersey or price outcome</li>
              <li>No skill, strategy, or user action can guarantee a specific result</li>
              <li>The system is designed to present all available jerseys over sufficient spin volume</li>
            </ul>
          </SubSection>
        </TermsSection>

        <TermsSection number="5" title="Purchase Terms">
          <SubSection title="5.1 Price">
            <p>
              The price displayed at the conclusion of a spin event is the base price for that transaction. Front-facing prices reflect replica jersey pricing. If the User selects an authentic jersey at the claim confirmation stage, the price will adjust accordingly. Final price is confirmed before payment is initiated. Prices are displayed in South African Rand (ZAR).
            </p>
          </SubSection>
          <SubSection title="5.2 Jersey types">
            <p><strong className="text-bone">Replica jerseys</strong> — standard licensed replicas. Base pricing applies.</p>
            <p><strong className="text-bone">Authentic jerseys</strong> — official match specification jerseys. Higher price point applies. Final pricing confirmed at claim confirmation stage.</p>
          </SubSection>
          <SubSection title="5.3 Payment">
            <p>
              Payment is processed via the User's selected payment provider from the available options presented at the claim confirmation stage. By completing a purchase, the User agrees to the selected payment provider's terms and conditions in addition to these Terms.
            </p>
          </SubSection>
          <SubSection title="5.4 Claim permanence">
            <p>
              A completed purchase is final. The Operator does not offer exchanges, returns, or cancellations outside of the refund condition described in Section 6 and applicable consumer protection law under the Consumer Protection Act 68 of 2008.
            </p>
          </SubSection>
          <SubSection title="5.5 User's right to receive purchased item">
            <p>
              In accordance with the Consumer Protection Act 68 of 2008, the Operator confirms that the User's right to receive their purchased item is protected. The Operator does not have the capability to unilaterally revoke a User's purchased item following payment confirmation. In the event of complications in service or supply chain that affect fulfillment, the Operator will communicate any cancellation or delay across all affected users. No individual user will be solely and exclusively disadvantaged.
            </p>
          </SubSection>
          <SubSection title="5.6 Inventory availability">
            <p>
              Jersey availability is subject to stock. If a selected jersey is unavailable in the User's required size at the time of purchase, the Operator will notify the User and offer available alternatives. The Operator makes no guarantee of availability for any specific jersey or size.
            </p>
          </SubSection>
        </TermsSection>

        <TermsSection number="6" title='Refund Condition — "Free If They Win"'>
          <SubSection title="6.1 Eligibility">
            <p>A User is eligible for a full refund of their purchase price if all of the following conditions are met:</p>
            <ul className="list-disc pl-5 mt-1 space-y-1">
              <li>The purchase was completed within the promotional period</li>
              <li>The jersey purchased represents the national team that wins the 2026 FIFA World Cup Final</li>
              <li>The User registered their prediction (backing that team) at the time of purchase</li>
              <li>The purchase was completed through the Site and payment was confirmed</li>
              <li>The refund request is submitted within [CLAIM WINDOW TBC] of the confirmed Final result</li>
            </ul>
          </SubSection>
          <SubSection title="6.2 Refund scope">
            <p>Refunds cover the base jersey purchase price only. Delivery fees are excluded from the refund. The refund is issued to the original payment method used at time of purchase.</p>
          </SubSection>
          <SubSection title="6.3 One refund per customer">
            <p>One refund is permitted per customer account or verified email address.</p>
          </SubSection>
          <SubSection title="6.4 Refund processing">
            <p>Refunds will be processed within 30 days of the confirmed tournament result. The Operator will contact eligible Users via the email address associated with their account.</p>
          </SubSection>
          <SubSection title="6.5 Disqualification from refund">
            <p>A User is not eligible for a refund if:</p>
            <ul className="list-disc pl-5 mt-1 space-y-1">
              <li>The purchase was made outside the promotional period</li>
              <li>The purchased jersey does not represent the tournament winner</li>
              <li>The User did not register a prediction at time of purchase</li>
              <li>The User's account is found to have violated these Terms</li>
              <li>Payment was not successfully completed and confirmed</li>
            </ul>
          </SubSection>
        </TermsSection>

        <TermsSection number="7" title="Delivery and Fulfillment">
          <SubSection title="7.1 Delivery">
            <p>Physical jerseys will be dispatched following payment confirmation. Delivery is handled locally. There are no shipping fees on local delivery. Delivery pricing and timelines are subject to confirmation as logistics partnerships are finalised — the Operator will communicate any changes to delivery terms in a timely and appropriate manner.</p>
          </SubSection>
          <SubSection title="7.2 Product description">
            <p>All jerseys sold through the Site are licensed products sourced from authorised suppliers. Product images are representative. Minor variations in colour or finish may occur.</p>
          </SubSection>
          <SubSection title="7.3 Sizing">
            <p>The User is responsible for selecting the correct size at the time of purchase. The Operator does not accept returns or exchanges for incorrect size selection outside of applicable consumer protection provisions under the Consumer Protection Act 68 of 2008.</p>
          </SubSection>
        </TermsSection>

        <TermsSection number="8" title="In-Game Currency (XP) and Pins">
          <SubSection title="8.1 XP / In-game currency">
            <p>XP is an in-game value unit earned exclusively through spin activity on the Site. XP has no monetary value and cannot be purchased with real money, exchanged for cash, or transferred between accounts. XP may be used within the Site to acquire in-game items when the relevant feature is unlocked.</p>
            <p>The Operator reserves the right to adjust XP earn rates and redemption values at any time. Users who have accumulated XP prior to any rate adjustment will not be disadvantaged — a correction mechanism will be applied to preserve relative value where applicable.</p>
          </SubSection>
          <SubSection title="8.2 Digital Pins">
            <p>Digital Pins are in-game items acquirable with XP only. They may not be purchased with real money under any circumstances. Digital Pins carry functional traits that affect the Site's price presentation system. Digital Pins have no monetary value, cannot be exchanged for cash, and are non-refundable.</p>
          </SubSection>
          <SubSection title="8.3 Real Pins">
            <p>Real Pins are in-game items earned through participation in promotional activations run by the Operator's partners. Real Pins may not be purchased with real money. Participation in partner activations may be subject to additional terms set by the relevant partner. The Operator is not responsible for the conduct or obligations of partner activations.</p>
          </SubSection>
        </TermsSection>

        <TermsSection number="9" title="User Accounts and Data">
          <SubSection title="9.1 Account creation">
            <p>A user account is created at the point of first purchase using the User's email address as the primary identifier. By creating an account, the User consents to the Operator storing and processing their data in accordance with the Privacy Policy [LINK TBC] and applicable data protection legislation.</p>
          </SubSection>
          <SubSection title="9.2 Data collected">
            <p>The Operator collects the following data in connection with use of the Site:</p>
            <ul className="list-disc pl-5 mt-1 space-y-1">
              <li>Email address</li>
              <li>Purchase history</li>
              <li>Spin activity (anonymised)</li>
              <li>Device and session data</li>
              <li>Marketing opt-in status</li>
            </ul>
          </SubSection>
          <SubSection title="9.3 Data use">
            <p>User data is used for order fulfillment, refund processing, promotional communications (where opted in), and internal analytics. The Operator does not sell user data to third parties.</p>
          </SubSection>
          <SubSection title="9.4 Marketing opt-in">
            <p>Users may opt in to marketing communications at the time of account creation. Opt-in is not a condition of purchase. Users may withdraw consent at any time via [unsubscribe method TBC].</p>
          </SubSection>
        </TermsSection>

        <TermsSection number="10" title="Intellectual Property">
          <p>The Kit Hunter brand, Site design, and all associated creative assets are the intellectual property of PitchSide Football. Licensed jersey products are the intellectual property of their respective rights holders. The FIFA World Cup marks and tournament branding are the property of FIFA. PitchSide Football claims no affiliation with or endorsement by FIFA.</p>
        </TermsSection>

        <TermsSection number="11" title="Limitation of Liability">
          <p>To the fullest extent permitted by applicable law, the Operator's liability to the User in connection with this promotion is limited to the purchase price paid by the User for the relevant transaction.</p>
          <p>The Operator is not liable for:</p>
          <ul className="list-disc pl-5 mt-1 space-y-1">
            <li>Indirect, consequential, or incidental loss of any kind</li>
            <li>Loss arising from the User's interpretation of the spin mechanic as a gambling activity</li>
            <li>Technical failures, interruptions, or errors beyond the Operator's reasonable control</li>
            <li>Actions or omissions of third-party payment providers, logistics partners, or partner activation organisers</li>
            <li>Tournament outcomes, scheduling changes, or FIFA decisions that affect refund eligibility</li>
          </ul>
        </TermsSection>

        <TermsSection number="12" title="Prohibited Conduct">
          <p>Users must not:</p>
          <ul className="list-disc pl-5 mt-1 space-y-1">
            <li>Attempt to manipulate, reverse-engineer, or exploit the spin mechanic or weighting system</li>
            <li>Create multiple accounts to circumvent the one-refund-per-customer rule</li>
            <li>Use automated tools or scripts to interact with the Site</li>
            <li>Engage in fraudulent payment activity</li>
            <li>Attempt to purchase XP or Digital Pins with real money through any means</li>
          </ul>
          <p>The Operator reserves the right to suspend or terminate any account found to be in violation of these Terms and to withhold any pending refund or fulfillment in such cases.</p>
        </TermsSection>

        <TermsSection number="13" title="Campaign Modification and Termination">
          <p>
            The Operator reserves the right to modify, suspend, or terminate the campaign at any time. In such circumstances, communication will be timely and appropriate — notice will be provided to users in a manner that gives reasonable time to respond where response is required. Users who have completed purchases prior to any termination retain their rights under Section 6 and applicable consumer protection law.
          </p>
        </TermsSection>

        <TermsSection number="14" title="Dispute Resolution">
          <SubSection title="14.1 First contact">
            <p>Any dispute arising from these Terms or a transaction on the Site should be directed to the Operator in the first instance at [CONTACT EMAIL TBC]. The Operator will endeavour to resolve disputes within 30 business days of initial contact.</p>
          </SubSection>
          <SubSection title="14.2 Escalation">
            <p>
              If a dispute cannot be resolved directly with the Operator, the User may escalate to the Consumer Goods and Services Ombud (CGSO), the recognised industry ombud for consumer goods and services disputes in South Africa, operating under the Consumer Protection Act 68 of 2008.
            </p>
            <p className="text-bone/50 text-xs italic">Note: CGSO alignment and jurisdiction to be verified by legal counsel prior to publication.</p>
            <p>CGSO contact: <span className="text-flare">www.cgso.org.za</span></p>
          </SubSection>
          <SubSection title="14.3 Governing law">
            <p>These Terms are governed by the laws of the Republic of South Africa. Any disputes not resolved through the above process shall be subject to the jurisdiction of the South African courts.</p>
          </SubSection>
        </TermsSection>

        <TermsSection number="15" title="Amendments">
          <p>
            The Operator reserves the right to amend these Terms at any time as the product develops. Material changes will be communicated via the Site in a timely and appropriate manner. Continued use of the Site following notification of changes constitutes acceptance of the revised Terms.
          </p>
        </TermsSection>

        <TermsSection number="16" title="Contact">
          <p>For queries relating to these Terms, purchases, refunds, or fulfillment:</p>
          <p className="text-bone/50">[CONTACT EMAIL TBC]</p>
          <p className="text-bone/50">PitchSide Football</p>
          <p className="text-bone/50">[ADDRESS TBC]</p>
        </TermsSection>

        <div className="border-t border-ash/30 pt-8 text-center">
          <p className="font-grotesk text-ash text-xs">
            Kit Hunter — PitchSide Football | World Cup 2026 Edition
          </p>
          <p className="font-grotesk text-ash/50 text-xs mt-1">
            Terms & Conditions Draft — Subject to Legal Review
          </p>
          <p className="font-grotesk text-ash/30 text-xs mt-1">
            CGSO alignment requires independent legal verification before publication
          </p>
          <p className="font-grotesk text-ash/30 text-xs mt-1">
            v{VERSION} — {BUILD_DATE}
          </p>
        </div>
      </main>
    </div>
  );
}
