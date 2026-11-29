#!/usr/bin/env bash
# Einmalige Einrichtung auf dem Server (als root ausführen).
# Legt einen eingeschränkten Benutzer "partygames" an, trägt den öffentlichen SSH-Schlüssel ein
# und erlaubt genau die Befehle, die für Updates nötig sind. Mehrfaches Ausführen ist unschädlich.
set -euo pipefail

APP_USER=partygames
PUBKEY_FILE=/root/partygames_deploy.pub
APP_DIR=/opt/partygames

if [ "$(id -u)" -ne 0 ]; then echo "Bitte als root ausführen." >&2; exit 1; fi
if [ ! -s "$PUBKEY_FILE" ]; then echo "Öffentlicher Schlüssel fehlt: $PUBKEY_FILE" >&2; exit 1; fi

id -u "$APP_USER" >/dev/null 2>&1 || adduser --disabled-password --gecos "" "$APP_USER"

install -d -m 700 -o "$APP_USER" -g "$APP_USER" "/home/$APP_USER/.ssh"
touch "/home/$APP_USER/.ssh/authorized_keys"
cat "$PUBKEY_FILE" >> "/home/$APP_USER/.ssh/authorized_keys"
sort -u "/home/$APP_USER/.ssh/authorized_keys" -o "/home/$APP_USER/.ssh/authorized_keys"
chown "$APP_USER:$APP_USER" "/home/$APP_USER/.ssh/authorized_keys"
chmod 600 "/home/$APP_USER/.ssh/authorized_keys"

install -d -o "$APP_USER" -g "$APP_USER" "$APP_DIR"

# Nur diese Befehle darf der Benutzer mit sudo ausführen (ohne Passwort).
cat > /etc/sudoers.d/partygames <<'EOF'
partygames ALL=(root) NOPASSWD: /usr/bin/systemctl restart partygames-web, /usr/bin/systemctl restart partygames-ws, /usr/bin/systemctl status partygames-web, /usr/bin/systemctl status partygames-ws, /usr/sbin/nginx -t, /usr/bin/systemctl reload nginx
EOF
chmod 440 /etc/sudoers.d/partygames
visudo -cf /etc/sudoers.d/partygames

echo "Fertig. Benutzer: $APP_USER, Verzeichnis: $APP_DIR"
echo "Bestehende Dienste (z. B. der Prozess auf 127.0.0.1:3000) wurden nicht angefasst."
