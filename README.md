# Projet 3 — Observabilité & Déploiement Kubernetes (`kind`)

Déploiement et supervision d'une pile applicative sur **Kubernetes (`kind`)** sous **WSL2 (Ubuntu 24.04)** avec collecte de métriques via **Prometheus** et visualisation via **Grafana (`11.2.0`)**.

- **Dépôt** : `https://github.com/ghoumeni/projet-k8s-observability`
- **Cluster** : `kind` (`lab-k8s`)
- **Namespaces** : `app` (application) et `monitoring` (Prometheus & Grafana)

## Architecture

- **Namespace `app`** :
  - `web-api` (`Deployment`, 2 réplicas, `ClusterIP:8080`, `ConfigMap` `api-config`, `readinessProbe` & `livenessProbe` sur `/`, stratégie `RollingUpdate` avec `maxUnavailable: 0`, `maxSurge: 1`, révision 2 validée).
  - `postgres` (`Deployment`, 1 réplique, `ClusterIP:5432`, volume `emptyDir` monté sur `/var/lib/postgresql/data`).
- **Namespace `monitoring`** :
  - `prometheus` (collecte des métriques, `ConfigMap` `prometheus-config`, service `prometheus-svc` `9090/TCP`).
  - `grafana` (`11.2.0`, `ConfigMap` `grafana-datasources`, provisionnement automatique du tableau de bord **Observability K8s** via `grafana-dashboards-provider` et `grafana-dashboards-backup`, service `grafana-svc` `3000/TCP`).

## Choix de l'outil de supervision

- **Prometheus + Grafana** : standard léger et natif Kubernetes, compatible avec l'export JSON de tableaux de bord et le provisionnement déclaratif par `ConfigMap` (persistance après recréation de pod).

## Manifestes et reproductibilité

- Application de pile : `app-stack.yaml`
- Manifestes nettoyés : `manifests/clean/`
- Script de réinstallation : `bootstrap-monitoring.sh`

## Vérification & accès monitoring

- Port-forward : `kubectl port-forward -n monitoring deploy/grafana 3000:3000` puis `http://localhost:3000` (`admin` / `admin`).
- Dashboard **Observability K8s** validé avec **3 panneaux** :
  1. `count(up{job="k8s-api-pods"} == 1)`
  2. `sum(rate(http_requests_total[1m]))`
  3. `up{job="k8s-api-pods"}`
- Résolution de conflit `ConfigMap` : `kubectl apply --server-side --force-conflicts -f manifests/clean/monitoring-base-configmaps.yaml -n monitoring`.
