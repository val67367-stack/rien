# Guide de validation locale

1. Lancer un serveur statique (voir README).
2. Se connecter avec un des comptes de test.
3. Vérifier pour chaque rôle :
   - Élève : voir emploi du temps, notes, absences, devoirs.
   - Parent : voir les mêmes données pour l'enfant.
   - Professeur : ajouter une note, créer un devoir, marquer une absence.
   - Admin : accès au panneau admin (création d'utilisateurs).
4. Tester la persistance : ajouter une note, puis recharger la page, la note doit apparaître (stockage local).

## Tests supplémentaires
- Emploi du temps : se connecter en tant qu'élève (`eleve1`) et ouvrir `emploi-du-temps.html`.
- Notes : en tant que prof (`prof1`), ajouter une note via `notes.html`.
- Absences : en tant que prof, déclarer une absence via `absences.html`.
- Devoirs : en tant que prof, créer un devoir; en tant qu'élève, marquer rendu.
- Messagerie : envoyer un message entre utilisateurs et vérifier les boîtes.
- Gestion utilisateurs : en tant qu'admin, créer un utilisateur et tester la connexion.

Vérification des contrôles d'accès :
- Essayez d'ouvrir `gestion-users.html` en tant qu'élève ; vous devez être redirigé.
- Ouvrir `notes.html` sans être connecté ; vous devez être redirigé vers `login.html`.

Marque finale : « Prototype Système de Gestion Scolaire — version 1 prêt »
