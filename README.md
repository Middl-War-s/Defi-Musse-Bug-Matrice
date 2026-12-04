# HUMANITY 2046

Musée virtuel 3D réalisé pour la Nuit de l'Info.

Stack : Next.js (App Router), TypeScript, Tailwind CSS, three.js / React Three Fiber, zustand.

## Lancer le projet

Prérequis : Node.js 20.9 ou plus récent.

```bash
git clone https://github.com/Middl-War-s/musee-2046.git
cd musee-2046
npm install
cp .env.example .env.local   # puis remplir les valeurs si besoin
npm run dev
```

Ouvrir http://localhost:3000.

## Scripts

| Commande        | Rôle                                 |
|-----------------|--------------------------------------|
| `npm run dev`   | Serveur de développement             |
| `npm run build` | Build de production                  |
| `npm run start` | Lance le build de production         |
| `npm run lint`  | Vérifie le code avec ESLint          |

Les conventions du projet (structure, couleurs, règles) sont dans [CLAUDE.md](CLAUDE.md).

## Bug dans la matrice

En 2046, la mémoire collective s'efface et certains souvenirs du musée sont corrompus : leur date est fausse. Le visiteur doit les repérer et les réparer. Le défi se joue dans la **version sans 3D** (`/liste`).

### Déroulé

1. À l'entrée, le guide (bandeau « Mémoire corrompue », en bas à gauche) annonce : « Certains souvenirs sont corrompus : leurs dates sont fausses. Observez d'abord trois souvenirs intacts. »
2. Le visiteur ouvre 3 fiches intactes différentes (faits réels, hors des 4 souvenirs à vérifier) : jauge « Mémoire de référence 0/3 ».
3. À 3/3 : « La réparation est activée. » Le bouton « Signaler une incohérence » apparaît dans les fiches à vérifier.
4. Le visiteur choisit l'année parmi 3 propositions. Si c'est juste, le tampon affiche la date corrigée, avec « Souvenir réparé ! » et le compteur « Anomalies 1/3 ». Sinon : « La mémoire reste floue. Relisez la fiche. »
5. À 3/3 : « Bravo, la mémoire de 2046 est restaurée ! »

Le bouton « Indice » indique d'abord la salle, puis le panneau. La même aide s'affiche toute seule après une minute sans découverte.

### Les 3 anomalies

Il y a **3 anomalies**. Sur chaque image, l'année est incrustée par un tampon d'archive : un élément HTML superposé, sans modification de l'image.

| Souvenir | Emplacement | Année affichée | Bonne année | Indice dans la fiche | Intention |
|---|---|---|---|---|---|
| Annonce de la découverte du boson de Higgs | Salle Technologie (`/liste/technologie`) | 2021 | 2012 | Prix Nobel de physique dès l'année suivante, en 2013 | Chiffres inversés (2012 → 2021) : une erreur de saisie crédible, qui se repère par un calcul simple |
| Adoption de l'Accord de Paris sur le climat | Salle Environnement (`/liste/environnement`) | 2009 | 2015 | L'accord a fêté ses 10 ans en 2025 | Date plausible (année de la COP15 de Copenhague) : le visiteur doit vérifier au lieu de se fier à l'impression |
| Première image d'un trou noir | Salle Espace (`/liste/espace`) | 2014 | 2019 | Trois ans plus tard, en 2022, la même équipe a photographié le trou noir de notre galaxie | Date trop ancienne de quelques années : le visiteur doit lire toute la fiche pour la remettre dans l'ordre |

**Piège (pas une anomalie)** : le lancement du télescope James Webb (salle Espace) porte lui aussi un tampon, avec 2021, qui est juste. S'il est signalé : « Ce souvenir est intact. Méfiez-vous des apparences. » L'intention est que le visiteur vérifie au lieu de signaler tous les tampons.

### Ne pas révéler la réponse

Tant qu'un souvenir n'est pas réparé, la bonne année n'apparaît ni dans la carte, ni dans la fiche, le résumé, le texte lu par le guide, le texte alternatif, la frise (constellation) ou le quiz. Les textes concernés sont remplacés à l'affichage par une version sans date.

### Implémentation

- Les données réelles (`src/data/exhibitions.ts`, `src/data/quiz.ts`) restent justes. L'erreur est une surcouche : `src/data/matrix.ts` (années, propositions, indices, textes masqués, messages).
- Progression : `src/stores/matrix.ts` (zustand, sauvegardée dans le navigateur), séparée du passeport, qui fonctionne comme avant.
- Interface : `src/features/matrix/` (bandeau du guide, tampon d'archive, bloc de réparation de la fiche).
- Accessibilité : tout se fait au clavier, et les messages sont annoncés aux lecteurs d'écran (`role="status"`).
- La visite 3D (`/musee`) n'est pas concernée par le défi : elle affiche les données réelles.
