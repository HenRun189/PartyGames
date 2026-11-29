# Baut PartyGames lokal und lädt es auf den Server (henrun.de/partygame).
# Voraussetzung: einmalig deploy/server-setup.sh und deploy/server-install.sh auf dem Server ausgeführt.
# Aufruf im Projektordner:  .\deploy\deploy.ps1
param(
  [string]$Server = "partygames@henrun.de",
  [string]$Key = "$HOME\.ssh\partygames_deploy"
)
$ErrorActionPreference = "Stop"
$ssh = @("-i", $Key, "-o", "BatchMode=yes", "-o", "IdentitiesOnly=yes")

Write-Host "1/4 Bauen …"
npm run build:static
if ($LASTEXITCODE -ne 0) { throw "build:static fehlgeschlagen" }
npm run build:ws
if ($LASTEXITCODE -ne 0) { throw "build:ws fehlgeschlagen" }

Write-Host "2/4 Hochladen …"
ssh @ssh $Server "rm -rf /opt/partygames/www.new && mkdir -p /opt/partygames/www.new"
scp @ssh -r out $Server`:/opt/partygames/www.new/partygame
scp @ssh dist/ws.cjs $Server`:/opt/partygames/ws.cjs.new

Write-Host "3/4 Umschalten …"
ssh @ssh $Server "cd /opt/partygames && rm -rf www.old && { [ -d www ] && mv www www.old || true; } && mv www.new www && rm -rf www.old && mv ws.cjs.new ws.cjs"

Write-Host "4/4 Raumserver neu starten …"
ssh @ssh $Server "sudo systemctl restart partygames-ws && sudo systemctl status partygames-ws --no-pager | head -5"
Write-Host "Fertig: https://henrun.de/partygame/"
