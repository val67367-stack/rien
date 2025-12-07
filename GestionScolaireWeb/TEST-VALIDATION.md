# Guide de validation locale

1. Lancer un serveur statique (voir README).
2. Se connecter avec un des comptes de test.
3. Vérifier pour chaque rôle :
   - Élève : voir emploi du temps, notes, absences.
   - Parent : voir les mêmes données pour l'enfant.
   - Professeur : voir liste des élèves, ajouter une note via le formulaire.
   - Admin : accès au panneau admin (basique).
4. Tester la persistance : ajouter une note, puis recharger la page, la note doit apparaître (stockage local).
5. Vérifier responsive sur mobile (réduire largeur du navigateur).

Bugs connus : interface minimale, pas de validation avancée des formulaires.

Tests supplémentaires pour pages fonctionnelles :

1. Emploi du temps :
   - Connectez-vous en tant qu'élève (`eleve1`) et ouvrez `emploi-du-temps.html`.
   - Vérifiez que les créneaux de `localStorage` s'affichent.

2. Notes :
   - En tant qu'élève, ouvrez `notes.html` et vérifiez les notes listées.
   - En tant que professeur (`prof1`), ouvrez `notes.html`, ajoutez une note pour un élève (id) et vérifiez persistance après rechargement.

3. Absences :
   - En tant que professeur, marquez une absence via `absences.html` pour un élève.
   - En tant qu'élève/parent, vérifiez que l'absence apparaît pour l'élève concerné.

4. Devoirs :
   - En tant que professeur, créez un devoir (classe id 1) via `devoirs.html`.
   - En tant qu'élève, marquez un devoir comme rendu et vérifiez que l'entrée est enregistrée.

7. Upload de rendus (nouvelle fonctionnalité) :
   - En tant qu'élève (`eleve1`), ouvrez `devoirs.html`, sélectionnez un devoir (id) et choisissez un fichier via le champ "Fichier (rendu)", puis cliquez sur "Déposer le rendu".
   - Vérifiez l'apparition du message de succès local.
   - Cliquez sur "Voir mes rendus" pour lister vos rendus. Testez le téléchargement depuis le lien (doit créer un fichier via `data:` sans appel réseau).
   - En tant que professeur (`prof1`), ouvrez votre tableau de bord et vérifiez dans la section "Rendus des élèves" que le rendu apparaît et que le lien "Télécharger" récupère correctement le fichier.

5. Messagerie :
   - Envoyez un message depuis un utilisateur vers un autre (utiliser les ids d'utilisateur).
   - Vérifiez l'affichage dans la liste des messages pour l'expéditeur et le destinataire.

6. Gestion utilisateurs (admin) :
   - Connectez-vous en tant qu'`admin`, ouvrez `gestion-users.html`, créez un utilisateur test.
   - Vérifiez que l'utilisateur apparaît dans la liste et qu'il peut se connecter ensuite.

Vérification des contrôles d'accès :
 - Essayez d'ouvrir `gestion-users.html` en tant qu'élève ; vous devez être redirigé vers votre tableau de bord.
 - Essayez d'ouvrir `notes.html` sans être connecté ; vous devez être redirigé vers `login.html`.

Marque finale : « Prototype Système de Gestion Scolaire version 1 prêt »
