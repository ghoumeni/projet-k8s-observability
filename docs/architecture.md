# Architecture Kubernetes — API Node.js + PostgreSQL & Observabilité

**Responsable :** GHOUMA RYM  
**Classe :** 3_ING_TWI  
**Environnement :** WSL (Ubuntu) · Docker · kind · kubectl · Prometheus · Grafana  

## 1. Vue d'ensemble
Déploiement d'une API REST Node.js/Express connectée à une base PostgreSQL dans le namespace `app-k8s`, avec supervision applicative et système via Prometheus et Grafana.

## 2. Composants Kubernetes
- **Namespace `app-k8s` :** isole l'application, les configurations, le stockage et la supervision.
- **PostgreSQL (`Deployment` + `PVC` + `Service`) :**
  - Base `postgres:16-alpine` exposée en interne via `postgres-svc:5432` (`ClusterIP`).
  - Persistance des données via un `PersistentVolumeClaim` (`postgres-pvc`, `1Gi`) monté sur `/var/lib/postgresql/data`.
- **API Web (`Deployment` + `Service`) :**
  - Réplicas multiples (`replicas: 2`) avec stratégie `RollingUpdate` (`maxUnavailable: 0`, `maxSurge: 1`).
  - Configuration non sensible via `ConfigMap` (`api-config`), secrets via `Secret` (`db-secret`).
  - Exposition interne via `api-svc` (`ClusterIP`), accès local par `kubectl port-forward`.
  - Probes `readinessProbe` et `livenessProbe` sur `/healthz`.
  - Exposition des métriques Prometheus sur `/metrics`.

## 3. Choix de l'outil de supervision
**Prometheus + Grafana** (stack standard CNCF) :
- Scraping automatique des pods annotés `prometheus.io/scrape: "true"`.
- Dashboard Grafana centré sur 3 métriques clés : débit HTTP (`req/s`), latence `p95` et mémoire résidente (`RSS`).
