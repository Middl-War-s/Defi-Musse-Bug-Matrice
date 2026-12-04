"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  IDLE_HINT_DELAY,
  REFERENCE_GOAL,
  getAnomalies,
  getCorruptedMemory,
  getExhibition,
  getExhibitionKind,
  getRoom,
  getRooms,
  matrixText,
} from "@/src/data";
import { useMatrix, useMatrixProgress } from "@/src/stores/matrix";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** Prochain souvenir intact à observer (réel, hors des souvenirs à vérifier). */
function nextReference(references: string[]): string | undefined {
  return getRooms()
    .flatMap((room) => room.exhibitionIds)
    .find((id) => {
      const exhibition = getExhibition(id);
      return (
        exhibition !== undefined &&
        getExhibitionKind(exhibition) === "fait" &&
        !getCorruptedMemory(id) &&
        !references.includes(id)
      );
    });
}

/**
 * Bandeau du guide du défi « Bug dans la matrice » (bas gauche) : consignes,
 * jauge « Mémoire de référence », compteur d'anomalies et bouton « Indice »
 * (la salle, puis le panneau). Même aide après une minute sans découverte.
 * Les changements sont annoncés aux lecteurs d'écran.
 */
export default function MatrixGuide() {
  const { hydrated, references, repaired, activated } = useMatrixProgress();
  const hint = useMatrix((state) => state.hint);
  const nextHint = useMatrix((state) => state.nextHint);

  const anomalies = getAnomalies();
  const total = anomalies.length;
  const done = repaired.length >= total;

  // Cible de l'aide : un souvenir intact à observer, puis une anomalie.
  const target = !activated
    ? nextReference(references)
    : anomalies.find((memory) => !repaired.includes(memory.exhibitionId))?.exhibitionId;

  // Aide automatique après une minute sans découverte.
  useEffect(() => {
    if (!hydrated || done || !target) return;
    const timer = setInterval(() => {
      const { lastProgressAt, restartIdleTimer } = useMatrix.getState();
      if (Date.now() - lastProgressAt < IDLE_HINT_DELAY) return;
      useMatrix.getState().nextHint(target);
      restartIdleTimer();
    }, 5_000);
    return () => clearInterval(timer);
  }, [hydrated, done, target]);

  const message = done ? matrixText.done : activated ? matrixText.activated : matrixText.intro;
  const shownHint = hint && hint.target === target && !done ? hint : null;
  const hintExhibition = shownHint ? getExhibition(shownHint.target) : undefined;
  const hintRoom = hintExhibition ? getRoom(hintExhibition.roomId) : undefined;

  return (
    <>
    {/* Espace en bas de page : le bandeau fixe ne cache pas les derniers liens. */}
    <div aria-hidden="true" className="h-48" />
    <aside
      aria-labelledby="matrice-titre"
      className="fixed bottom-4 left-4 z-40 flex w-[22rem] max-w-[calc(100vw-5.5rem)] flex-col gap-3 rounded-2xl border border-dashed border-accent2/70 bg-surface/95 p-4 text-text shadow-lg"
    >
      <h2
        id="matrice-titre"
        className="text-sm font-semibold tracking-widest text-accent2 uppercase"
      >
        Mémoire corrompue
      </h2>

      <div role="status" className="flex flex-col gap-3">
        <p className="text-base leading-snug">{message}</p>

        {activated ? (
          <p className="text-base">
            Anomalies{" "}
            <span className="font-semibold tabular-nums">
              {repaired.length}/{total}
            </span>
          </p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <p className="text-base">
              Mémoire de référence{" "}
              <span className="font-semibold tabular-nums">
                {references.length}/{REFERENCE_GOAL}
              </span>
            </p>
            <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-text/15">
              <div
                className="h-full rounded-full bg-accent2 motion-safe:transition-[width] motion-safe:duration-700"
                style={{ width: `${(references.length / REFERENCE_GOAL) * 100}%` }}
              />
            </div>
          </div>
        )}

        {shownHint && hintExhibition && hintRoom && (
          <p className="rounded-lg bg-bg/70 px-3 py-2 text-base leading-snug">
            <span className="font-semibold text-accent2">Indice : </span>
            {shownHint.step === 1 ? (
              <>
                {activated
                  ? "un souvenir corrompu se cache dans la salle "
                  : "un souvenir intact vous attend dans la salle "}
                <Link
                  href={`/liste/${hintRoom.id}`}
                  className={`underline underline-offset-2 hover:text-accent ${focusRing}`}
                >
                  {hintRoom.name}
                </Link>
                .
              </>
            ) : (
              <>
                {activated ? "regardez le panneau " : "ouvrez le panneau "}
                <Link
                  href={`/liste/${hintRoom.id}#expo-${hintExhibition.id}`}
                  className={`underline underline-offset-2 hover:text-accent ${focusRing}`}
                >
                  « {hintExhibition.title} »
                </Link>
                , salle {hintRoom.name}.
              </>
            )}
          </p>
        )}
      </div>

      {!done && target && (
        <button
          type="button"
          onClick={() => nextHint(target)}
          className={`inline-flex min-h-11 items-center self-start rounded-lg border border-accent2 px-4 text-base transition-colors hover:bg-accent2/25 ${focusRing}`}
        >
          Indice
        </button>
      )}
    </aside>
    </>
  );
}
