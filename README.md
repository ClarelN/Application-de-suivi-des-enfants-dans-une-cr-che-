# KidTrack — suivi des enfants en crèche

Application web de gestion d'une crèche : présences, suivi journalier (repas,
sieste, humeur), incidents, messagerie parents / équipe, annonces, événements,
tarifs et facturation.

| Dossier                         | Contenu                                         |
| ------------------------------- | ----------------------------------------------- |
| `BackEnd_GestionCreche/`        | API REST Laravel 12 + Sanctum                   |
| `FrontEnd_GestionCreche/`       | client React 19 + Vite                          |
| `Cahier_Des_Charges.md`         | expression du besoin                            |
| `Diagrammes/`, `Maquettes…/`    | conception UML, maquettes et charte graphique   |

## Démarrage rapide

Prérequis : PHP 8.2+, Composer, Node.js 20+.

```bash
# API
cd BackEnd_GestionCreche
composer install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
php artisan storage:link
php artisan serve                 # http://127.0.0.1:8000
```

```bash
# Client
cd FrontEnd_GestionCreche
cp .env.example .env
npm install
npm run dev                       # http://localhost:5173
```

Comptes créés par le seed (mot de passe `password123`, **à usage local uniquement**) :

| Rôle           | Identifiant                 |
| -------------- | --------------------------- |
| Administrateur | `admin@creche.cm`           |
| Éducateur      | `edu.poussins@creche.cm`    |
| Parent         | `parent.amougou@creche.cm`  |

## Rôles et droits

Chaque route de l'API est protégée par Sanctum et par le middleware `role` :

- **administrateur** : gestion complète (enfants, groupes, comptes, tarifs, factures, rapports CSV) ;
- **éducateur** : présences, suivi journalier et incidents, limités aux enfants de ses groupes ;
- **parent** : fiche, journal, factures et absences de son enfant ; messagerie avec l'équipe.

## Tests

```bash
cd BackEnd_GestionCreche && php artisan test
cd FrontEnd_GestionCreche && npm run lint && npm run build
```
