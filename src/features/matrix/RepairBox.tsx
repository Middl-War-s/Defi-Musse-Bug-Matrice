"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CorruptedMemory } from "@/src/types";
import { getAnomalies, matrixText } from "@/src/data";
import { useMatrix, useMatrixProgress } from "@/src/stores/matrix";
import Icon from "@/src/features/ui/Icon";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

type Feedback = { tone: "success" | "error" | "info"; lines: string[]; id: number };

/**
 * Bloc « mémoire corrompue » de la fiche d'un souvenir à vérifier : indice,
 * puis (réparation activée) bouton « Signaler une incohérence » et choix de
 * l'année parmi 3 propositions. Les retours sont annoncés aux lecteurs d'écran.
 */
export default function RepairBox({ memory }: { memory: CorruptedMemory }) {
  const { activated, repaired } = useMatrixProgress();
  const repair = useMatrix((state) => state.repair);
  const total = getAnomalies().length;
  const isRepaired = repaired.includes(memory.exhibitionId);

  const [choosing, setChoosing] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  // Change à chaque retour : un même message est de nouveau annoncé.
  const attempt = useRef(0);
  function show(tone: Feedback["tone"], lines: string[]) {
    attempt.current += 1;
    setFeedback({ tone, lines, id: attempt.current });
  }
  const firstChoiceRef = useRef<HTMLButtonElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const legendId = useId();

  useEffect(() => {
    if (choosing) firstChoiceRef.current?.focus();
  }, [choosing]);

  function report() {
    if (!memory.isAnomaly) {
      show("info", [matrixText.trap]);
      return;
    }
    setFeedback(null);
    setChoosing(true);
  }

  function choose(year: number) {
    if (year !== memory.correctYear) {
      show("error", [matrixText.wrong]);
      return;
    }
    const count = repaired.length + 1;
    repair(memory.exhibitionId);
    setChoosing(false);
    show("success", [
      matrixText.repaired,
      `Anomalies ${count}/${total}`,
      ...(count === total ? [matrixText.done] : []),
    ]);
    // Les choix disparaissent : le focus va sur le message.
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  // Rien à montrer sur le piège tant que la réparation n'est pas activée.
  if (!memory.isAnomaly && !activated) return null;

  return (
    <section
      aria-labelledby={titleId}
      className="mt-8 flex flex-col gap-4 rounded-xl border border-dashed border-accent2/60 bg-bg/60 p-4"
    >
      <h3 id={titleId} className="text-lg font-semibold">
        Mémoire corrompue
      </h3>

      {memory.hint && !isRepaired && (
        <p className="text-base leading-relaxed">
          <span className="font-semibold text-accent2">Indice : </span>
          {memory.hint}
        </p>
      )}

      {isRepaired && !feedback && (
        <p className="inline-flex items-center gap-2 text-base text-accent">
          <Icon name="check" className="size-4" />
          {matrixText.repaired}
        </p>
      )}

      {activated && !isRepaired && !choosing && (
        <button
          type="button"
          onClick={report}
          className={`inline-flex min-h-11 items-center gap-2 self-start rounded-lg border border-accent2 px-4 text-base text-text transition-colors hover:bg-accent2/25 ${focusRing}`}
        >
          {matrixText.report}
        </button>
      )}

      {choosing && !isRepaired && (
        <fieldset aria-describedby={legendId} className="flex flex-col gap-3">
          <legend id={legendId} className="mb-2 text-base">
            Quelle est la bonne année ?
          </legend>
          <div className="flex flex-wrap gap-3">
            {memory.choices.map((year, i) => (
              <button
                key={year}
                ref={i === 0 ? firstChoiceRef : undefined}
                type="button"
                onClick={() => choose(year)}
                className={`min-h-11 min-w-20 rounded-lg border border-text/25 bg-surface px-4 font-display text-lg font-semibold tabular-nums transition-colors hover:border-accent hover:text-accent ${focusRing}`}
              >
                {year}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div
        ref={statusRef}
        role="status"
        tabIndex={-1}
        className="focus:outline-none"
      >
        {feedback && (
          <div
            key={feedback.id}
            className={`flex flex-col gap-1 text-base ${
              feedback.tone === "success"
                ? "text-accent"
                : feedback.tone === "error"
                  ? "text-text"
                  : "text-muted"
            }`}
          >
            {feedback.lines.map((line) => (
              <p key={line} className={line === feedback.lines[0] ? "font-semibold" : ""}>
                {line}
              </p>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
