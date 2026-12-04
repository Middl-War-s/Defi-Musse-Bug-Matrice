type Props = {
  year: number;
  /** Souvenir réparé : tampon « Date corrigée ». */
  repaired: boolean;
  size?: "card" | "panel";
};

/**
 * Tampon d'archive incrusté sur l'image d'un souvenir à vérifier (élément HTML
 * superposé : l'image d'origine n'est pas modifiée). Décoratif : l'année est
 * donnée aux lecteurs d'écran par le texte de la carte ou de la fiche.
 */
export default function ArchiveStamp({ year, repaired, size = "card" }: Props) {
  return (
    <div
      aria-hidden="true"
      className={`absolute bottom-3 left-4 flex -rotate-3 flex-col items-start rounded-md border-2 border-double bg-bg/85 px-3 py-1.5 leading-none ${
        repaired ? "border-accent text-accent" : "border-accent2 text-text"
      }`}
    >
      <span
        className={`text-xs font-semibold tracking-widest uppercase ${
          repaired ? "text-accent" : "text-muted"
        }`}
      >
        {repaired ? "Date corrigée" : "Archive · date"}
      </span>
      <span
        className={`font-display font-bold tracking-tight tabular-nums ${
          size === "panel" ? "text-6xl" : "text-[clamp(2.75rem,7vw,4rem)]"
        }`}
      >
        {year}
      </span>
    </div>
  );
}
