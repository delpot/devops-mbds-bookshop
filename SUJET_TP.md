# 📋 SUJET TP — Bookshop

## Contexte

On te fournit ce repo contenant 4 services applicatifs (`frontend`, `api`, `worker`, `db`) + 1 service tiers (`cache` Redis). 

Voir `README.md` pour l'architecture complète.

**Ton travail** : containeriser, orchestrer, automatiser et déployer cette application.

---

## Spécifications techniques

### `frontend` (React + nginx)
- Build : `npm install && npm run build` → produit `build/`
- En production, on sert `build/` avec **nginx**
- ⚠️ **Important** : nginx doit utiliser une config custom (`nginx.conf` fourni) qui fait proxy `/api/*` vers le service `api`
  - Sans ça, le navigateur ne pourra pas joindre l'API (le frontend tourne dans le navigateur, pas dans le container)
- Écoute sur port **80**

### `api` (Node.js / Express)
- Lance avec : `npm install && npm start`
- Écoute sur port **3000**
- Variables d'environnement :
  - `DATABASE_URL=postgres://user:pass@db:5432/bookshop`
  - `REDIS_URL=redis://cache:6379`
- Endpoints : `/`, `/health`, `/books`, `/stats`

### `worker` (Python)
- Lance avec : `pip install -r requirements.txt && python worker.py`
- N'écoute aucun port (process en arrière-plan)
- Mêmes variables d'environnement que l'API
- ⚠️ `psycopg2-binary` peut nécessiter `gcc` à l'install sur Alpine

### `db` (PostgreSQL)
- Image officielle `postgres`
- Le fichier `db/init.sql` doit être exécuté à l'initialisation (mécanisme `/docker-entrypoint-initdb.d/`)
- Variables :
  - `POSTGRES_USER=user`
  - `POSTGRES_PASSWORD=pass`
  - `POSTGRES_DB=bookshop`

### `cache` (Redis)
- Image officielle `redis:alpine` directement (pas de Dockerfile à écrire)

---

## Exercice 1 : Dockerfiles

Crée des Dockerfiles **optimisés** pour `frontend`, `api`, `worker`, `db`.

**Critères** :
- Multi-stage builds quand pertinent (frontend++)
- Images de base Alpine quand possible
- Optimisation du cache (deps avant code)
- Tailles raisonnables (frontend < 50 Mo, api < 200 Mo, worker < 100 Mo)

**Astuce frontend** : 
```
Stage 1 (build) → node:alpine, npm install, npm run build
Stage 2 (final) → nginx:alpine
COPY build/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

---

## Exercice 2 : Docker Compose

Écris un `compose.yaml` à la racine qui :
- Lance les 5 services
- Permet la communication par nom de service
- N'expose à l'extérieur que `frontend` (port 80 hôte)
- Utilise un volume pour persister PostgreSQL
- Configure les bonnes variables d'environnement
- Utilise `depends_on` pertinent

**Test final** : `docker compose up`, ouvrir http://localhost/ dans le navigateur, voir la liste des livres et pouvoir en ajouter.

---

## Exercice 3 : GitHub Actions

Crée `.github/workflows/build-bookshop.yml` :
- Trigger : ajout d'un label sur une PR
- Build les images en parallèle
- Login Docker Hub via secrets (`DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`)
- 3 tags par image (`latest`, `${{ github.sha }}`, `${{ github.run_number }}`)

---

## Exercice 4 : Kubernetes

Manifestes à créer (dossier `k8s/`) :
- 1 Deployment + 1 Service par service applicatif (sauf worker, pas de Service)
- 1 ConfigMap pour les URLs (DATABASE_URL, REDIS_URL)
- 1 Secret pour POSTGRES_PASSWORD
- 1 PersistentVolumeClaim pour PostgreSQL

**Test final** : `kubectl apply -f k8s/`, port-forward sur le frontend, accès via http://localhost:8080/

---

## Exercice 5 (bonus) : Healthchecks

Ajoute `livenessProbe` et `readinessProbe` sur les Deployments `frontend` et `api`.

L'API expose déjà un endpoint `/health` que tu peux utiliser pour la liveness.

---

## ⚠️ Pièges potentiels

1. **`COPY src dest` vs `COPY src dest/`** : copie le contenu vs préserve le dossier
2. **Frontend dans le navigateur** : ne peut pas joindre `http://api:3000` directement → besoin du proxy nginx
3. **Volume Postgres** : si tu fais `docker compose down -v` tu perds les données. Sans `-v`, tu les gardes.
4. **`init.sql` ne s'exécute QUE sur base vide** : si la base existe déjà (volume), le script ne sera pas rejoué.
5. **psycopg2 sur Alpine** : peut nécessiter `gcc`, `musl-dev`, `libpq-dev`. Si build qui plante, ajouter ces paquets.
6. **GitHub Actions** : `context:` doit pointer sur le bon dossier, et les tags doivent inclure le `username/`.
7. **K8s images privées** : penser à passer ses repos Docker Hub en public
8. **K8s selectors** : le `selector` du Service doit matcher le `label` des pods (sinon le service ne route rien)

---

## 🎯 Stratégie de travail recommandée

1. **Commence par faire marcher chaque service isolément avec Docker** (`docker build` + `docker run`)
2. **Ensuite passe à Compose** : 2 services qui se parlent, puis ajoute les autres
3. **Optimise les Dockerfiles** une fois que tout marche en Compose
4. **Workflow GitHub Actions** : commence avec `on: push` pour itérer vite, finis avec le bon trigger
5. **Kubernetes en dernier** : Deployments → Services → port-forward → ConfigMap/Secret/PVC

---

Bon TP ! 💪

Si tu bloques, tu peux consulter `SOLUTIONS_PARTIELLES.md` (mais essaie d'abord !).
