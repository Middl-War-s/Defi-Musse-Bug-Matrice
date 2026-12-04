"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { REFERENCE_GOAL } from "@/src/data";
import { useHydrated } from "./useHydrated";

/** Aide en cours : d'abord la salle (étape 1), puis le panneau (étape 2). */
export type MatrixHint = { target: string; step: 1 | 2 };

type MatrixState = {
  /** Souvenirs intacts observés (3 suffisent pour activer la réparation). */
  references: string[];
  /** Anomalies réparées. */
  repaired: string[];
  /** Dernière découverte (ms) : sert à l'aide automatique. Non sauvegardé. */
  lastProgressAt: number;
  /** Aide affichée. Non sauvegardée. */
  hint: MatrixHint | null;
  /** À l'ouverture d'une fiche intacte : compte un souvenir de référence. */
  addReference: (id: string) => void;
  repair: (id: string) => void;
  /** Bouton « Indice » ou aide automatique : avance d'une étape. */
  nextHint: (target: string) => void;
  /** Aide automatique : remet le minuteur à zéro sans compter de découverte. */
  restartIdleTimer: () => void;
};

export const useMatrix = create<MatrixState>()(
  persist(
    (set, get) => ({
      references: [],
      repaired: [],
      lastProgressAt: Date.now(),
      hint: null,
      addReference: (id) => {
        const { references } = get();
        if (references.length >= REFERENCE_GOAL || references.includes(id)) return;
        set({ references: [...references, id], lastProgressAt: Date.now(), hint: null });
      },
      repair: (id) => {
        if (get().repaired.includes(id)) return;
        set((state) => ({
          repaired: [...state.repaired, id],
          lastProgressAt: Date.now(),
          hint: null,
        }));
      },
      nextHint: (target) => {
        const { hint } = get();
        set({
          hint: hint?.target === target ? { target, step: 2 } : { target, step: 1 },
        });
      },
      restartIdleTimer: () => set({ lastProgressAt: Date.now() }),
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
