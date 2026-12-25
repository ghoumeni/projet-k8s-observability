# Projet 3 — Observabilité & Déploiement Kubernetes (`kind`)

## Architecture
- **Cluster** : `kind` (`lab-k8s`) sous WSL2 (Ubuntu 24.04).
- **Namespace `app`** :
  - `web-api` (`Deployment`, 2 réplicas, `ClusterIP:8080`, `ConfigMap` `api-config`, `readinessProbe` & `livenessProbe` sur `/`, stratégie `RollingUpdate` avec `maxUnavailable: 0`, `maxSurge: 1`, révision 2 validée).
  - `postgres` (`Deployment`, 1 réplica, `ClusterIP:5432`, volume `emptyDir` monté sur `/var/lib/postgresql/data`).
- **Namespace `monitoring`** :
  - `prometheus` (collecte des métriques, `ConfigMap` `prometheus-config`).
  - `grafana` (visualisation, `ConfigMap` `grafana-datasources`, provisionnement automatique du dashboard **Observability K8s** via `grafana-dashboards-provider` et `grafana-dashboards-backup`).

## Choix de l'outil de supervision
- **Prometheus + Grafana** : standard léger et natif Kubernetes, compatible avec l'export JSON de dashboards et le provisionnement déclaratif par `ConfigMap` (persistance après recréation de pod).

## Manifests & reproductibilité
- Stack applicative : `app-stack.yaml`
- Manifests nettoyés : `manifests/clean/`
- Script de réinstallation : `bootstrap-monitoring.sh`
