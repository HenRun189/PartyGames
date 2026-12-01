# Baut PartyGames lokal und lädt es auf den Server (henrun.de/partygame).
# Voraussetzung: einmalig deploy/server-setup.sh und deploy/server-install.sh auf dem Server ausgeführt.
# Aufruf im Projektordner:  .\deploy\deploy.ps1
param(
  [string]$Server = "partygames@henrun.de",
  [string]$Key = "$HOME\.ssh\partygames_deploy"
)
# Warnungen auf stderr (z. B. von Next.js) dürfen das Skript nicht abbrechen; Fehler prüfen wir über die Exit-Codes.
$ErrorActionPreference = "Continue"
function Test-Step($name) { if ($LASTEXITCODE -ne 0) { throw "$name fehlgeschlagen (Exit-Code $LASTEXITCODE)" } }
$ssh = @("-i", $Key, "-o", "BatchMode=yes", "-o", "IdentitiesOnly=yes")

Write-Host "1/4 Bauen …"
npm run build:static
if ($LASTEXITCODE -ne 0) { throw "build:static fehlgeschlagen" }
npm run build:ws
if ($LASTEXITCODE -ne 0) { throw "build:ws fehlgeschlagen" }

Write-Host "2/4 Hochladen …"
ssh @ssh $Server "rm -rf /opt/partygames/www.new && mkdir -p /opt/partygames/www.new"
Test-Step "Vorbereiten auf dem Server"
scp @ssh -r out $Server`:/opt/partygames/www.new/partygame
Test-Step "Hochladen der Seite"
scp @ssh dist/ws.cjs $Server`:/opt/partygames/ws.cjs.new
Test-Step "Hochladen des Raumservers"

Write-Host "3/4 Umschalten …"
# Ordner vom Windows-Upload haben Rechte 700; nginx (www-data) muss sie lesen dürfen.
ssh @ssh $Server "chmod -R u=rwX,go=rX /opt/partygames/www.new /opt/partygames/ws.cjs.new"
Test-Step "Rechte setzen"
ssh @ssh $Server "cd /opt/partygames && rm -rf www.old && { [ -d www ] && mv www www.old || true; } && mv www.new www && rm -rf www.old && mv ws.cjs.new ws.cjs"
Test-Step "Umschalten"

Write-Host "4/4 Raumserver neu starten …"
ssh @ssh $Server "sudo systemctl restart partygames-ws && systemctl is-active partygames-ws"
Test-Step "Neustart des Raumservers"
Write-Host "Fertig: https://henrun.de/partygame/"
