# KidTrack — client web

Interface React (Vite) de l'application de suivi des enfants en crèche.
Elle consomme l'API Laravel du dossier `BackEnd_GestionCreche`.

```bash
cp .env.example .env   # ajuster VITE_API_URL si besoin
npm install
npm run dev            # http://localhost:5173
```

| Script            | Rôle                                   |
| ----------------- | -------------------------------------- |
| `npm run dev`     | serveur de développement               |
| `npm run build`   | build de production dans `dist/`       |
| `npm run preview` | sert le build sur http://localhost:4173 |
| `npm run lint`    | ESLint                                 |

## Organisation

- `src/router` : routes, chargées à la demande et protégées par rôle (`RequireSpace`)
- `src/services` : client HTTP (`api.js`), session et authentification
- `src/hooks` : `useApi` (lecture) et `useResource` (liste CRUD)
- `src/components/ui` : états de chargement, d'erreur et de liste vide, panneaux, dialogues
- `src/pages/{admin,educateur,parent}` : écrans de chaque espace
- `src/utils/format.js` : libellés métier (statuts, gravité, repas, humeur) et formats (montants, dates)

Une réponse 401 de l'API efface la session et renvoie vers `/login`.

## Identité visuelle

L'interface reprend le cahier de liaison papier des crèches françaises :
encre marine sur papier d'école, réglure Seyès et marge rouge (`.cahier`),
écriture cursive d'école (Playwrite FR Moderne, `.cursive`) réservée aux prénoms
des enfants et aux mots de l'équipe. Le texte courant utilise Atkinson Hyperlegible,
conçue pour la lisibilité. Chaque espace a sa couleur de gommette :
sapin pour l'équipe, ciel pour les familles, encre pour l'administration.
Les polices sont servies localement (`@fontsource`), sans appel à un CDN.
