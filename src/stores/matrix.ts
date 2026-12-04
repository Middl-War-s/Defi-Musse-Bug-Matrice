"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { REFERENCE_GOAL } from "@/src/data";
import { useHydrated } from "./useHydrated";

type MatrixState = {
  /** Souvenirs intacts observés (3 suffisent pour activer la réparation). */
  references: string[];
  /** Anomalies réparées. */
  repaired: string[];
  /** À l'ouverture d'une fiche intacte : compte un souvenir de référence. */
  addReference: (id: string) => void;
  repair: (id: string) => void;
};

export const useMatrix = create<MatrixState>()(
  persist(
    (set, get) => ({
      references: [],
      repaired: [],
      addReference: (id) => {
        const { references } = get();
        if (references.length >= REFERENCE_GOAL || references.includes(id)) return;
        set({ references: [...references, id] });
      },
      repair: (id) => {
        if (get().repaired.includes(id)) return;
        set((state) => ({ repaired: [...state.repaired, id] }));
      },
    }),
    {
      name: "humanity2046-matrice",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ references: state.references, repaired: state.repaired }),
    },
  ),
);

/**
 * Progression lue après l'hydratation (localStorage), pour que le HTML du
 * serveur et celui du navigateur soient identiques.
 */
export function useMatrixProgress() {
  const hydrated = useHydrated();
  const references = useMatrix((state) => state.references);
  const repaired = useMatrix((state) => state.repaired);
  return {
    hydrated,
    references: hydrated ? references : [],
    repaired: hydrated ? repaired : [],
    activated: hydrated && references.length >= REFERENCE_GOAL,
  };
}
