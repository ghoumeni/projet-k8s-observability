# Projet 3 — Observabilité & Déploiement Kubernetes (`kind`)

Déploiement et supervision d'une pile applicative sur **Kubernetes (`kind`)** sous **WSL2 (Ubuntu 24.04)**, pensé comme un socle de continuité de service inspiré des exigences métier d'un environnement assurance (disponibilité API, suivi des flux, traçabilité et reprise rapide).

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

## Lien avec le contexte métier (Assurances Maghrebia — CRC)

Dans un centre de relation clientèle (CRC) où les équipes traitent en continu appels entrants/sortants, tickets CRM, e-mails et demandes de suivi (sinistres santé, attestations, relances), une coupure d'API bloque directement l'exploitation :

- **Zéro interruption lors des mises à jour** : `maxUnavailable: 0` et sondes `liveness`/`readiness` évitent de couper le service pendant un déploiement.
- **Pilotage par indicateurs** : le dashboard **Observability K8s** suit 3 signaux clés (nombre de pods API prêts, débit HTTP, état `up` des instances) pour détecter une dégradation avant l'escalade client.
- **Reproductibilité & audit** : manifests nettoyés dans `manifests/clean/` et script `bootstrap-monitoring.sh` pour reconstruire la supervision de façon traçable.

## Choix de l'outil de supervision

- **Prometheus + Grafana** : standard léger et natif Kubernetes, compatible avec l'export JSON de tableaux de bord et le provisionnement déclaratif par `ConfigMap` (persistance après recréation de pod).

## Manifestes et reproductibilité

- Application de pile : `app-stack.yaml`
- Manifestes nettoyés : `manifests/clean/`
- Script de réinstallation : `bootstrap-monitoring.sh`

## Vérification & accès monitoring

- Services exposés dans `monitoring` : `grafana-svc` (`3000/TCP`) et `prometheus-svc` (`9090/TCP`).
- Port-forward : `kubectl port-forward -n monitoring deploy/grafana 3000:3000` puis `http://localhost:3000` (`admin` / `admin`).
- Dashboard **Observability K8s** validé avec **3 panneaux** :
  1. `count(up{job="k8s-api-pods"} == 1)`
  2. `sum(rate(http_requests_total[1m]))`
  3. `up{job="k8s-api-pods"}`
- Résolution de conflit `ConfigMap` : `kubectl apply --server-side --force-conflicts -f manifests/clean/monitoring-base-configmaps.yaml -n monitoring`.
