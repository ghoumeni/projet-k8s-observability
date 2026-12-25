#!/usr/bin/env bash
set -euo pipefail

CLUSTER_NAME="${1:-lab-k8s}"
MANIFEST_DIR="$HOME/projet-k8s-observability/manifests/clean"

if ! kind get clusters | grep -qx "$CLUSTER_NAME"; then
  echo "Cluster kind '$CLUSTER_NAME' introuvable. Lance d'abord: kind create cluster --name $CLUSTER_NAME" >&2
  exit 1
fi

kubectl config use-context "kind-$CLUSTER_NAME"
kubectl get ns monitoring >/dev/null 2>&1 || kubectl create ns monitoring

kubectl apply -f "$MANIFEST_DIR/monitoring-base-configmaps.yaml"
kubectl apply -f "$MANIFEST_DIR/grafana-dashboards-configmaps.yaml"
kubectl apply -f "$MANIFEST_DIR/grafana-deployment.yaml"
kubectl rollout status deploy grafana -n monitoring --timeout=120s
