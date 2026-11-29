#!/usr/bin/env bash
# Zweite Einrichtung auf dem Server (als root): Dienst für den Raumserver und nginx-Einbindung.
# Voraussetzung: deploy/server-setup.sh lief schon, und deploy/ liegt in /opt/partygames/deploy/.
# Mehrfaches Ausführen ist unschädlich. Ändert nur PartyGames-Dateien und fügt EINE Zeile in die
# nginx-Datei für henrun.de ein (mit Sicherung), danach wird die Konfiguration geprüft.
set -euo pipefail

APP_DIR=/opt/partygames
SNIPPET=/etc/nginx/snippets/henrun-sites.conf
INCLUDE_LINE="include /opt/partygames/deploy/nginx-partygame.conf;"

if [ "$(id -u)" -ne 0 ]; then echo "Bitte als root ausführen." >&2; exit 1; fi
[ -f "$APP_DIR/deploy/nginx-partygame.conf" ] || { echo "Fehlt: $APP_DIR/deploy/nginx-partygame.conf" >&2; exit 1; }

# Dienst anlegen, aktivieren und starten (ws.cjs muss vorher hochgeladen sein).
install -m 644 "$APP_DIR/deploy/partygames-ws.service" /etc/systemd/system/partygames-ws.service
systemctl daemon-reload
systemctl enable --now partygames-ws

# nginx: Einbindung einmalig eintragen, vorher Sicherung anlegen.
if ! grep -qF "$INCLUDE_LINE" "$SNIPPET"; then
  cp -a "$SNIPPET" "$SNIPPET.bak-partygames"
  printf '\n# PartyGames (henrun.de/partygame)\n%s\n' "$INCLUDE_LINE" >> "$SNIPPET"
fi
if nginx -t; then
  systemctl reload nginx
  echo "nginx neu geladen."
else
  echo "nginx-Test fehlgeschlagen, Änderung wird zurückgenommen." >&2
  cp -a "$SNIPPET.bak-partygames" "$SNIPPET"
  nginx -t
  exit 1
fi
echo "Fertig."
