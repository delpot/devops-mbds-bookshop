# Bookshop

Mini-application de gestion de livres en ligne, composée de 5 services :

- **`frontend`** : Application React qui affiche la liste des livres et permet d'en ajouter
- **`api`** : API REST en Node.js / Express
- **`worker`** : Programme Python en tâche de fond (met à jour un compteur de livres dans Redis toutes les minutes)
- **`db`** : Base de données PostgreSQL
- **`cache`** : Redis utilisé par l'API et le worker

## Architecture

```
                    ┌─────────────┐
   navigateur ─────▶│  frontend   │ (port 80)
                    │   nginx     │
                    └──────┬──────┘
                           │
                           ▼ http://api:3000
                    ┌─────────────┐
                    │     api     │ (port 3000)
                    │  Node.js    │
                    └──┬───────┬──┘
                       │       │
              ┌────────┘       └─────────┐
              ▼                          ▼
       ┌───────────┐              ┌───────────┐
       │    db     │              │   cache   │
       │ Postgres  │◀─────────────│   Redis   │
       │ (port 5432)              │ (port 6379)
       └───────────┘              └─────▲─────┘
                                        │
                                  ┌─────┴─────┐
                                  │  worker   │
                                  │  Python   │
                                  └───────────┘
```

## Endpoints de l'API

- `GET /` : message de bienvenue
- `GET /health` : healthcheck
- `GET /books` : liste tous les livres
- `POST /books` : ajoute un livre (body JSON : `{ "title": "...", "author": "..." }`)
- `GET /stats` : retourne le compteur mis à jour par le worker

## TP : à toi de jouer

Ton travail consiste à :

1. Écrire les Dockerfiles (`frontend/`, `api/`, `worker/`, `db/`)
2. Écrire le `compose.yaml` à la racine
3. Écrire le workflow GitHub Actions
4. Écrire les manifestes Kubernetes

Voir le sujet complet pour les consignes détaillées.
