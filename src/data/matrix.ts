import type { CorruptedMemory, Exhibition, QuizQuestion } from "../types";

// Défi « Bug dans la matrice ».
// Surcouche d'affichage : les données réelles (exhibitions.ts, quiz.ts) restent
// justes. Tant qu'un souvenir n'est pas réparé, on affiche l'année erronée et
// des textes d'où la bonne année a été retirée.

export const corruptedMemories: CorruptedMemory[] = [
  {
    exhibitionId: "boson-de-higgs",
    shownYear: 2021,
    correctYear: 2012,
    isAnomaly: true,
    choices: [2008, 2012, 2021],
    hint: "Cette découverte a reçu le prix Nobel de physique dès l'année suivante, en 2013.",
    masked: {
      summary:
        "Le CERN annonce la découverte d'une nouvelle particule au Grand collisionneur de hadrons (LHC) : le boson de Higgs, prédit près de 50 ans plus tôt.",
      imageAlt:
        "Trajectoires de particules d’une collision de protons enregistrée par le détecteur CMS du CERN",
    },
    maskedQuiz: { "tech-1": "Où le boson de Higgs a-t-il été découvert ?" },
  },
  {
    exhibitionId: "accord-de-paris",
    shownYear: 2009,
    correctYear: 2015,
    isAnomaly: true,
    choices: [2005, 2009, 2015],
    hint: "Cet accord a fêté ses 10 ans en 2025.",
    masked: {
      summary:
        "Lors de la COP21, à Paris, 196 parties adoptent le premier accord universel sur le climat. Objectif : contenir le réchauffement nettement sous 2 °C et poursuivre les efforts pour le limiter à 1,5 °C.",
    },
  },
  {
    exhibitionId: "trou-noir",
    shownYear: 2014,
    correctYear: 2019,
    isAnomaly: true,
    choices: [2014, 2019, 2022],
    hint: "Trois ans plus tard, en 2022, la même équipe a photographié le trou noir au centre de notre galaxie.",
    masked: {
      summary:
        "La collaboration Event Horizon Telescope dévoile la première image d'un trou noir, au cœur de la galaxie M87, à 55 millions d'années-lumière. Huit radiotélescopes répartis sur la planète ont travaillé ensemble comme un télescope de la taille de la Terre.",
    },
    maskedQuiz: {
      "espace-3": "Dans quelle galaxie se trouve le premier trou noir photographié ?",
    },
  },
  {
    // Piège : le lancement date bien de 2021.
    exhibitionId: "james-webb",
    shownYear: 2021,
    correctYear: 2021,
    isAnomaly: false,
    choices: [],
  },
];

/** Nombre de souvenirs intacts à observer avant de pouvoir réparer. */
export const REFERENCE_GOAL = 3;

/** Délai sans découverte avant l'aide automatique (ms). */
export const IDLE_HINT_DELAY = 60_000;

export const matrixText = {
  intro:
    "Certains souvenirs sont corrompus : leurs dates sont fausses. Observez d'abord trois souvenirs intacts.",
  activated: "La réparation est activée.",
  repaired: "Souvenir réparé !",
  wrong: "La mémoire reste floue. Relisez la fiche.",
  trap: "Ce souvenir est intact. Méfiez-vous des apparences.",
  done: "Bravo, la mémoire de 2046 est restaurée !",
  report: "Signaler une incohérence",
};

export function getCorruptedMemory(id: string): CorruptedMemory | undefined {
  return corruptedMemories.find((memory) => memory.exhibitionId === id);
}

/** Les vraies anomalies (sans le piège), dans l'ordre de recherche. */
export function getAnomalies(): CorruptedMemory[] {
  return corruptedMemories.filter((memory) => memory.isAnomaly);
}

/**
 * Exposition telle qu'elle doit être affichée : année erronée et textes
 * masqués avant réparation, bonne année après. Sans surcouche, inchangée.
 */
export function getDisplayedExhibition(
  exhibition: Exhibition,
  repaired: boolean,
): Exhibition {
  const memory = getCorruptedMemory(exhibition.id);
  if (!memory) return exhibition;
  if (repaired && memory.isAnomaly) {
    return { ...exhibition, year: memory.correctYear };
  }
  return { ...exhibition, ...memory.masked, year: memory.shownYear };
}

/** Question du quiz sans la bonne année d'une anomalie pas encore réparée. */
export function getDisplayedQuestion(
  question: QuizQuestion,
  repairedIds: string[],
): QuizQuestion {
  const memory = corruptedMemories.find(
    (m) => m.maskedQuiz?.[question.id] && !repairedIds.includes(m.exhibitionId),
  );
  const masked = memory?.maskedQuiz?.[question.id];
  return masked ? { ...question, question: masked } : question;
}
