# Authentification et rôles — GestionScolaireWeb (prototype)

But : fournir un mécanisme simple pour prototype local.

- Les utilisateurs sont définis dans le `localStorage` (clef `gsw_data_v1`) dans `users`.
- Chaque utilisateur a : `id`, `username`, `password`, `role`, `name`.
- Rôles pris en charge : `eleve`, `parent`, `prof`, `admin`.
- Méthode d'authentification : comparaison simple de `username` + `password` (mot de passe en clair). Pour un prototype local uniquement.

Important : Aucune dépendance ou service externe n'est utilisé pour l'authentification. Tout est géré localement dans le navigateur et `localStorage`. Ne pas intégrer Formspree, services d'authentification externes, ou CDNs.

Upload locaux :

- Les rendus de devoir sont stockés localement sous la clé `travel_gsw_devoirs_rendus`.
- Structure d'un rendu :

```
{
	id: "<ID>",
	devoirId: "<ID du devoir>",
	eleveId: "<ID utilisateur>",
	nomFichier: "...",
	typeMime: "...",
	base64: "...",
	dateDepot: "ISO timestamp"
}
```

Les fichiers sont lus en local (FileReader) et convertis en base64. Aucune transmission réseau.

## API client
- `window.GSW_auth.login(username,password)` — tente connexion, retourne {ok:true,user:...} ou {ok:false,msg:...}
- `window.GSW_auth.logout()` — supprime la session et redirige vers `login.html`
- `window.GSW_auth.getCurrent()` — retourne l'objet session {id,username,role,name} ou `null`.
- `window.GSW_auth.authorizePage(allowedRoles)` — vérifie l'accès et redirige si non autorisé.

## Améliorations recommandées
- Hachage des mots de passe (bcrypt) côté serveur
- Backend avec sessions / tokens pour production
- Validation et sanitation des entrées côté serveur
