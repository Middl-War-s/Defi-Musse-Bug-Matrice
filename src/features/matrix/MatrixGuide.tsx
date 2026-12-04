"use client";

import Link from "next/link";
import { REFERENCE_GOAL, getAnomalies, getExhibition, getRoom, matrixText } from "@/src/data";
import { useMatrixProgress } from "@/src/stores/matrix";
import Icon from "@/src/features/ui/Icon";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/**
 * Alerte compacte du défi « Bug dans la matrice » (une ligne, en bas à
 * gauche) : d'abord la mémoire de référence (0/3), puis la salle où se trouve
 * le prochain bug, avec un lien pour s'y rendre, et le compteur d'anomalies.
 * `currentRoomId` : salle affichée, pour dire « dans cette salle ».
 */
export default function MatrixGuide({ currentRoomId }: { currentRoomId?: string }) {
  const { hydrated, references, repaired, activated } = useMatrixProgress();
  if (!hydrated) return null;

  const anomalies = getAnomalies();
  const total = anomalies.length;
  const next = anomalies.find((memory) => !repaired.includes(memory.exhibitionId));
  const nextRoom = next ? getRoom(getExhibition(next.exhibitionId)?.roomId ?? "") : undefined;

  let content;
  if (!activated) {
    content = (
      <span>
        Ouvrez 3 souvenirs intacts pour activer la réparation{" "}
        <span className="font-semibold tabular-nums">
          {references.length}/{REFERENCE_GOAL}
        </span>
      </span>
    );
  } else if (!nextRoom) {
    content = (
      <span className="inline-flex items-center gap-1.5 text-accent">
        <Icon name="check" className="size-4" />
        {matrixText.done}
      </span>
    );
  } else {
    const here = nextRoom.id === currentRoomId;
    content = (
      <span>
        <span className="font-semibold text-accent2">Bug détecté</span>{" "}
        {here ? (
          "dans cette salle : cherchez le tampon d'archive."
        ) : (
          <>
            dans la salle{" "}
            <Link
              href={`/liste/${nextRoom.id}`}
              className={`font-semibold underline underline-offset-2 hover:text-accent ${focusRing}`}
            >
              {nextRoom.name}
            </Link>
          </>
        )}{" "}
        <span className="text-muted tabular-nums">
          · Anomalies {repaired.length}/{total}
        </span>
      </span>
    );
  }

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-40 flex min-h-12 max-w-[calc(100vw-5.5rem)] items-center gap-2 rounded-full border border-dashed border-accent2/70 bg-surface/95 px-4 py-2 text-sm leading-snug text-text shadow-lg sm:text-base"
    >
      <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent2" />
      {content}
    </div>
  );
}
