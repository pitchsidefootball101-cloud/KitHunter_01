import { db, participantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export interface WeightedParticipant {
  id: string;
  name: string;
  flag_asset: string;
  kit_image: string;
  confederation: string;
  world_cups_won: number;
  tournament_appearances: number;
  band: number;
  baseline_weight: number;
  current_multiplier: number;
  status: string;
  eliminated_at: string | null;
  group: string;
  effective_weight: number;
}

export function weightedRandom<T extends { effective_weight: number }>(items: T[]): T | null {
  if (!items.length) return null;
  const totalWeight = items.reduce((sum, item) => sum + item.effective_weight, 0);
  if (totalWeight === 0) return items[Math.floor(Math.random() * items.length)];

  let random = Math.random() * totalWeight;
  for (const item of items) {
    random -= item.effective_weight;
    if (random <= 0) return item;
  }
  return items[items.length - 1];
}

export async function getActiveParticipants(): Promise<WeightedParticipant[]> {
  const rows = await db
    .select()
    .from(participantsTable)
    .where(eq(participantsTable.status, "ACTIVE"));

  return rows.map((p) => ({
    ...p,
    effective_weight: p.baseline_weight * p.current_multiplier,
  }));
}

// ─── Confirmed price floors and band multipliers (from spec) ──────────────────
const PRICE_FLOORS = { replica: 1600, authentic: 2500 } as const;

const BAND_MULTIPLIERS: Record<number, { min: number; max: number }> = {
  1: { min: 1.6, max: 1.9 }, // Favorites
  2: { min: 1.3, max: 1.5 }, // Contenders
  3: { min: 1.1, max: 1.2 }, // Fielders
  4: { min: 1.0, max: 1.0 }, // Outside — floor only
};

function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function roundToClean(price: number): number {
  if (price >= 2000) return Math.round(price / 200) * 200;
  return Math.round(price / 100) * 100;
}

/**
 * Calculate price using confirmed price floors and band multiplier ranges.
 * @param participantBand - The participant's band (1–4)
 * @param phaseMultiplier - Tournament phase multiplier (default 1.0)
 * @param jerseyType - 'replica' (default R1600 floor) or 'authentic' (R2500 floor)
 */
export function calculatePrice(
  participantBand: number,
  phaseMultiplier = 1.0,
  jerseyType: "replica" | "authentic" = "replica"
): number {
  const floor = PRICE_FLOORS[jerseyType];
  const bandKey = Math.min(Math.max(Math.round(participantBand) || 4, 1), 4);
  const range = BAND_MULTIPLIERS[bandKey] ?? BAND_MULTIPLIERS[4];
  const bandMult = randomInRange(range.min, range.max);
  const raw = floor * bandMult * phaseMultiplier;
  return Math.max(floor, roundToClean(raw));
}

// ─── Legacy price band selector (kept for backward compatibility) ─────────────
export interface PriceBandDef {
  id: string;
  label: string;
  min: number;
  max: number;
  rounding: number;
  active: boolean;
  weight: number;
}

export function selectPriceBand(bands: PriceBandDef[]): PriceBandDef {
  const active = bands.filter((b) => b.active);
  if (!active.length) {
    return { id: "mid", label: "Mid", min: 900, max: 1600, rounding: 100, active: true, weight: 1.0 };
  }
  const totalWeight = active.reduce((sum, b) => sum + b.weight, 0);
  let random = Math.random() * totalWeight;
  for (const band of active) {
    random -= band.weight;
    if (random <= 0) return band;
  }
  return active[active.length - 1];
}
