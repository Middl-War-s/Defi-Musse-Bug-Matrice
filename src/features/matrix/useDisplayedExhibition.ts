"use client";

import type { Exhibition } from "@/src/types";
import { getCorruptedMemory, getDisplayedExhibition } from "@/src/data";
import { useMatrixProgress } from "@/src/stores/matrix";

/**
 * Exposition à afficher (année du tampon, textes sans la bonne année tant que
 * le souvenir n'est pas réparé), et son état dans le défi.
 */
export function useDisplayedExhibition(exhibition: Exhibition) {
  const { repaired } = useMatrixProgress();
  const memory = getCorruptedMemory(exhibition.id);
  const isRepaired = repaired.includes(exhibition.id);
  return {
    shown: getDisplayedExhibition(exhibition, isRepaired),
    memory,
    isRepaired,
  };
}
