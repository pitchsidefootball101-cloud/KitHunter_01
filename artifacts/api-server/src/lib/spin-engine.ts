import { db, participantsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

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

export function calculatePrice(band: PriceBandDef, multiplier: number): number {
  const base = Math.floor(Math.random() * (band.max - band.min + 1)) + band.min;
  const withMultiplier = base * multiplier;
  const rounded = Math.round(withMultiplier / band.rounding) * band.rounding;
  const clamped = Math.max(band.min, Math.round(rounded / 100) * 100);
  return clamped;
}
