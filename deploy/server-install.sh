#!/usr/bin/env bash
# Zweite Einrichtung auf dem Server (als root): Dienst für den Raumserver und nginx-Einbindung.
# Voraussetzung: deploy/server-setup.sh lief schon, und deploy/ liegt in /opt/partygames/deploy/.
# Mehrfaches Ausführen ist unschädlich. Ändert nur PartyGames-Dateien und fügt EINE Zeile in die
# nginx-Datei für henrun.de ein (mit Sicherung), danach wird die Konfiguration geprüft.
set -euo pipefail

APP_DIR=/opt/partygames
SNIPPET=/etc/nginx/snippets/henrun-sites.conf
NGINX_CONF=/etc/nginx/snippets/partygame.conf
INCLUDE_LINE="include /etc/nginx/snippets/partygame.conf;"

if [ "$(id -u)" -ne 0 ]; then echo "Bitte als root ausführen." >&2; exit 1; fi
[ -f "$APP_DIR/deploy/nginx-partygame.conf" ] || { echo "Fehlt: $APP_DIR/deploy/nginx-partygame.conf" >&2; exit 1; }

# Dienst anlegen, aktivieren und starten (ws.cjs muss vorher hochgeladen sein).
install -m 644 "$APP_DIR/deploy/partygames-ws.service" /etc/systemd/system/partygames-ws.service
systemctl daemon-reload
systemctl enable --now partygames-ws

# nginx: Die Konfiguration wird als root-eigene Kopie abgelegt (nicht aus dem Deploy-Ordner eingebunden,
# damit der eingeschränkte Benutzer nginx nicht verändern kann). Änderungen an nginx-partygame.conf
# wirken erst, wenn dieses Skript erneut als root läuft.
[ -f "$NGINX_CONF" ] && cp -a "$NGINX_CONF" "$NGINX_CONF.bak-partygames"
install -o root -g root -m 644 "$APP_DIR/deploy/nginx-partygame.conf" "$NGINX_CONF"

# Einbindung einmalig eintragen, vorher Sicherung anlegen.
if ! grep -qF "$INCLUDE_LINE" "$SNIPPET"; then
  cp -a "$SNIPPET" "$SNIPPET.bak-partygames"
  printf '\n# PartyGames (henrun.de/partygame)\n%s\n' "$INCLUDE_LINE" >> "$SNIPPET"
fi
if nginx -t; then
  systemctl reload nginx
  echo "nginx neu geladen."
else
  echo "nginx-Test fehlgeschlagen, Änderung wird zurückgenommen." >&2
  [ -f "$SNIPPET.bak-partygames" ] && cp -a "$SNIPPET.bak-partygames" "$SNIPPET"
  [ -f "$NGINX_CONF.bak-partygames" ] && cp -a "$NGINX_CONF.bak-partygames" "$NGINX_CONF"
  nginx -t
  exit 1
fi
echo "Fertig."
