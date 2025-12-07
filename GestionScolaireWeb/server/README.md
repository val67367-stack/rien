GSW Local Backend
=================

This is a self-hosted Node.js + SQLite backend intended to run locally.

Quick start:

1. Install dependencies:

```powershell
cd server
npm install
```

2. Run migrations and start server:

```powershell
node src/migrate.js
node server.js
```

The server serves uploads from `/uploads` and stores SQLite DB in `server/data.sqlite` by default.
# GestionScolaireWeb - Backend

Backend minimal en Node.js + Express + SQLite pour remplacer la logique locale.

Installation

```powershell
cd server
npm install
npm start
```

Variables d'environnement (optionnel)
- `PORT` (par défaut 3001)
- `JWT_SECRET` (secret JWT)
- `ADMIN_PWD` (mot de passe admin seed)

API (exemples)
- POST `/api/auth/login` {username,password} -> {user,token}
- POST `/api/auth/register` {username,password,display_name,role}
- GET `/api/users` (admin)
- GET `/api/users/me` (auth)
- Devoirs: GET `/api/devoirs`, POST `/api/devoirs` (teacher/admin)
- Rendus: POST `/api/devoirs/:id/rendu` (file), GET `/api/devoirs/:id/rendus`
- Messages: POST `/api/messages` (attachments via multipart), GET `/api/messages/inbox`

Stockage des fichiers
- Les fichiers uploadés sont dans `server_uploads/` et servis statiquement via `/uploads`.
