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
