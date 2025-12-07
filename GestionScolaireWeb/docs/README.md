# GestionScolaireWeb (Prototype)

Prototype léger de gestion scolaire pour usage local ou hébergement simple.

## Installation

1. Ouvrez le dossier `GestionScolaireWeb`.
2. Lancez un serveur statique (ex: Python) ou ouvrez `index.html` via un serveur local.

Exemple (PowerShell) :

```powershell
cd "c:\Users\Élève\Desktop\Nouveau dossier (5)\GestionScolaireWeb"
python -m http.server 8000; Start-Process "http://localhost:8000"
```

Important : Traitement 100% local — aucune dépendance externe. Toutes les fonctionnalités (forms, stockage, navigation) sont gérées uniquement dans le navigateur et `localStorage`.

Upload des rendus :

- Les élèves peuvent déposer un rendu depuis `devoirs.html`.
- Les fichiers sont lus en local (FileReader), convertis en base64 et stockés sous la clé `travel_gsw_devoirs_rendus` dans `localStorage`.
- Les professeurs peuvent consulter et télécharger les rendus depuis leur tableau de bord.
 
Améliorations récentes :

- Prévisualisation des rendus : images (vignettes) et fichiers texte (aperçu).
- Suppression locale des rendus disponible pour élèves et professeurs.
- Page `audit.html` : lance un scan local pour détecter toute référence externe (aucun appel réseau pendant l'analyse).

## Pages principales
- `index.html` — Page d'accueil
- `login.html` — Connexion
- `dashboard-eleve.html`, `dashboard-parent.html`, `dashboard-prof.html`, `dashboard-admin.html`
- `emploi-du-temps.html`, `notes.html`, `absences.html`, `devoirs.html`, `messagerie.html`, `gestion-users.html`

## Comptes de test
- `admin` / `admin`  (admin)
- `prof1` / `prof123` (professeur)
- `eleve1` / `eleve123` (élève)
- `parent1` / `parent123` (parent)

## Stockage
Données stockées localement dans `localStorage` sous la clé `gsw_data_v1`.

## License
Prototype éducatif — code libre pour usage personnel ou étude.
