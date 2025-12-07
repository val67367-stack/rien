# GestionScolaireWeb — Prototype local (minimal)

Ce dépôt contient un prototype minimal d'application de gestion scolaire 100% local (pas de serveur externe, pas de CDN).

Principales fonctionnalités incluses :
- Authentification multi-rôles (élève, parent, professeur, admin)
- Emploi du temps
- Notes
- Cahier de texte / Devoirs (upload + prévisualisation)
- Rendus de devoirs (upload base64, preview PDF/image/audio/video/text)
- Messagerie interne simple
- Tableaux de bord par rôle

Technologies
- HTML / CSS / JavaScript pur
- Stockage : `localStorage` pour les données principales et `IndexedDB` pour les fichiers (migration automatique, fallback localStorage)

Lancement local

```powershell
cd "c:\Users\Élève\Desktop\Nouveau dossier (5)\GestionScolaireWeb"
python -m http.server 8000
# puis ouvrir http://localhost:8000
```

Fichiers clés
- Pages : `index.html`, `login.html`, `dashboard-eleve.html`, `dashboard-parent.html`, `dashboard-prof.html`, `dashboard-admin.html`, `devoirs.html`, `messagerie.html`, `notes.html`, `emploi-du-temps.html`, `gestion-users.html`
- Styles : `assets/css/style.css`
- Modules JS : `assets/js/data.js`, `assets/js/auth.js`, `assets/js/devoirs.js`, `assets/js/devoirs-upload.js`, `assets/js/messages.js`, `assets/js/messaging.js`, `assets/js/storage-db.js`, `assets/js/nav.js`

Comptes de test (seed)
- `admin` / `admin` (admin)
- `prof1` / `prof123` (professeur)
- `eleve1` / `eleve123` (élève)
- `parent1` / `parent123` (parent)

Notes
- Tout est local : upload des fichiers se fait en base64 et stocké localement (IndexedDB si disponible).
- Pour réinitialiser, vider le `localStorage` et la base IndexedDB via les outils développeur.

Si tu veux, je peux :
- ajouter une interface d'édition/suppression complète pour les utilisateurs,
- ajouter export/impression du bulletin,
- améliorer l'UX/les avatars et la gestion des pièces jointes (prévisualisation multi-pages PDF, miniatures vidéo).
