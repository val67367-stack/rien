# Changelog

## 0.1.0 - Initial prototype
- Structure du projet créée
- Authentification minimale
- Dashboards de base pour chaque rôle
- Stockage local (localStorage) et seed de données
- Documentation initiale

## 0.1.1 - Mise à jour 07/12/2025
- Ajout des pages : emploi-du-temps, notes, absences, devoirs, messagerie, gestion-users
- Ajout de `nav.js` pour navigation dynamique
- Ajout de helpers dans `data.js` (getUsers, getNotes, ...)
- Ajout des docs dans `docs/`
## 0.1.2 - Upload local des rendus 07/12/2025
- Ajout du module `assets/js/devoirs-upload.js` pour lecture locale des fichiers et stockage base64
- Ajout des helpers `getRendus`, `addRendu`, `getRendusByDevoir` dans `assets/js/data.js` (clé `travel_gsw_devoirs_rendus`)
- Mise à jour de `devoirs.html` (champ upload, bouton "Voir mes rendus")
- Mise à jour de `dashboard-prof.html` (affichage des rendus et téléchargement local)
## 0.1.3 - Améliorations rendus & audit 07/12/2025
- Amélioration de l'interface des rendus (tableau stylé, prévisualisation image/text)
- Ajout de la suppression locale des rendus (`deleteRendu` dans `assets/js/data.js`) et boutons "Supprimer"
- Ajout de la page `audit.html` et `assets/js/audit.js` pour scanner le projet local et détecter références externes (analyse sans réseau)
- Mise à jour des docs pour documenter la prévisualisation, suppression et audit
