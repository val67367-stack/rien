# Authentification et rôles — GestionScolaireWeb (prototype)

But : fournir un mécanisme simple pour prototype local.

- Les utilisateurs sont définis dans le `localStorage` (clef `gsw_data_v1`) dans `users`.
- Chaque utilisateur a : `id`, `username`, `password`, `role`, `name`.
- Rôles pris en charge : `eleve`, `parent`, `prof`, `admin`.
- Méthode d'authentification : comparaison simple de `username` + `password` (mot de passe en clair). Pour un prototype local uniquement.

Améliorations possibles :
- Hachage des mots de passe (bcrypt) côté serveur.
- Remplacement du stockage local par un backend (Node/SQLite ou Firebase).
- Ajout de sessions sécurisées et tokens (JWT) pour un déploiement.
