#!/usr/bin/env bash
set -Eeuo pipefail
cd "$(dirname "$0")"
base=nives-server:2.15.0
backup=nives-server:2.15.0-pre-websearch
target=nives-server:2.15.0-websearch
id=$(sudo docker image inspect --format '{{.Id}}' "$base")
if sudo docker image inspect "$backup" >/dev/null 2>&1; then
  test "$(sudo docker image inspect --format '{{.Id}}' "$backup")" = "$id" || { echo "Existing backup differs; refusing to overwrite."; exit 1; }
else
  sudo docker tag "$id" "$backup"
fi
original_user=$(sudo docker image inspect --format '{{.Config.User}}' "$backup")
original_user=${original_user:-root}
sudo docker build --build-arg BASE_IMAGE="$backup" --build-arg ORIGINAL_USER="$original_user" -t "$target" .
sudo docker run --rm --network none --entrypoint node "$target" --check /app/dist/llm/openai-client.js
sudo docker run --rm --network none --entrypoint node "$target" -e 'import("/app/dist/llm/web-search.js").then(m => { if(m.WEB_SEARCH_TOOL.function.name !== "web_search") process.exit(1); console.log("web_search: OK") })'
sudo docker image inspect --format 'Image: {{.Id}} | User: {{.Config.User}}' "$target"
echo "Build listo. Producción no modificada. Cambiar únicamente la etiqueta image del servicio server de Nives a $target y verificar."
