import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatMoney(amount: number): string {
  return `R ${amount.toLocaleString('en-ZA')}`;
}

export function formatXp(xp: number): string {
  return xp.toLocaleString('en-US');
}

// ─── Flag URL helpers ─────────────────────────────────────────────────────────

// Known ISO 3166-1 alpha-2 codes for World Cup 2026 participants
const TEAM_ISO_MAP: Record<string, string> = {
  Argentina: "ar", Brazil: "br", France: "fr", Germany: "de", Spain: "es",
  England: "gb-eng", Portugal: "pt", Netherlands: "nl", Belgium: "be",
  Italy: "it", Uruguay: "uy", Mexico: "mx", Colombia: "co", Chile: "cl",
  Peru: "pe", Ecuador: "ec", USA: "us", "United States": "us", Canada: "ca",
  Japan: "jp", "South Korea": "kr", Korea: "kr", Australia: "au",
  Morocco: "ma", Senegal: "sn", Nigeria: "ng", Ghana: "gh", Cameroon: "cm",
  "Côte d'Ivoire": "ci", "Ivory Coast": "ci", Egypt: "eg",
  "Saudi Arabia": "sa", Iran: "ir", Qatar: "qa", Serbia: "rs",
  Croatia: "hr", Poland: "pl", Switzerland: "ch", Denmark: "dk",
  Turkey: "tr", Ukraine: "ua", Austria: "at", Hungary: "hu",
  Slovakia: "sk", Slovenia: "si", Albania: "al", Panama: "pa",
  "Costa Rica": "cr", Honduras: "hn", Bolivia: "bo", Venezuela: "ve",
  Paraguay: "py", "New Zealand": "nz", "DR Congo": "cd", "Congo DR": "cd",
  Tunisia: "tn", Algeria: "dz", Guatemala: "gt", Cuba: "cu",
  Azerbaijan: "az", Iraq: "iq", "United Arab Emirates": "ae", UAE: "ae",
  Wales: "gb-wls", Scotland: "gb-sct", "Northern Ireland": "gb-nir",
  Sweden: "se", Norway: "no", Finland: "fi", "Czech Republic": "cz",
  Romania: "ro", Greece: "gr", Bulgaria: "bg", Iceland: "is",
  Israel: "il", Georgia: "ge", Armenia: "am",
};

export interface FlagParticipant {
  flag_asset?: string;
  name?: string;
}

/**
 * Returns the best available flag URL for a participant.
 * Priority: iso_code from DB → flag_asset if URL → name lookup → placeholder
 */
export function getFlagUrl(participant: FlagParticipant, size: 40 | 80 | 160 = 80): string {
  // Use flag_asset if it's already a full URL (e.g. from API-Football sync)
  if (participant.flag_asset && participant.flag_asset.startsWith("http")) {
    return participant.flag_asset;
  }

  // Derive ISO from name map
  const name = participant.name ?? "";
  const iso = TEAM_ISO_MAP[name];
  if (iso) return `https://flagcdn.com/w${size}/${iso}.png`;

  // Try normalised name (lowercase, first word)
  const firstWord = name.split(" ")[0].toLowerCase();
  for (const [key, code] of Object.entries(TEAM_ISO_MAP)) {
    if (key.toLowerCase().startsWith(firstWord) && firstWord.length >= 4) {
      return `https://flagcdn.com/w${size}/${code}.png`;
    }
  }

  return `https://placehold.co/${size}x${Math.round(size * 0.67)}/1C1C1C/A8E63C?text=${encodeURIComponent(name.slice(0, 3).toUpperCase() || "---")}`;
}
