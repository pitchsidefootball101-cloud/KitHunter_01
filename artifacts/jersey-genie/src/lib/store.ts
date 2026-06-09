import { create } from "zustand";
import { SpinResult, Claim } from "@workspace/api-client-react";

type Position = "tunnel" | "kitroom" | "cabinet";
type Overlay = "payment" | "jersey-detail" | "spike" | "email" | null;

interface AppState {
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
  
  sessionXp: number;
  setSessionXp: (xp: number) => void;
  addSessionXp: (xp: number) => void;
  
  currentPosition: Position;
  setPosition: (pos: Position) => void;
  
  currentSpin: SpinResult | null;
  setCurrentSpin: (spin: SpinResult | null) => void;
  
  activeOverlay: Overlay;
  setOverlay: (overlay: Overlay) => void;

  selectedClaimId: string | null;
  setSelectedClaimId: (id: string | null) => void;

  paymentDetails: { amount: number, currency: string, reference: string } | null;
  setPaymentDetails: (details: { amount: number, currency: string, reference: string } | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  sessionId: null,
  setSessionId: (id) => set({ sessionId: id }),
  
  sessionXp: 0,
  setSessionXp: (xp) => set({ sessionXp: xp }),
  addSessionXp: (xp) => set((state) => ({ sessionXp: state.sessionXp + xp })),
  
  currentPosition: "tunnel",
  setPosition: (pos) => set({ currentPosition: pos }),
  
  currentSpin: null,
  setCurrentSpin: (spin) => set({ currentSpin: spin }),
  
  activeOverlay: null,
  setOverlay: (overlay) => set({ activeOverlay: overlay }),

  selectedClaimId: null,
  setSelectedClaimId: (id) => set({ selectedClaimId: id }),

  paymentDetails: null,
  setPaymentDetails: (details) => set({ paymentDetails: details }),
}));
