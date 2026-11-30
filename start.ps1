$node = "C:\Program Files\nodejs\node.exe"
$script = Join-Path $PSScriptRoot "server.js"
Start-Process -FilePath $node -ArgumentList "`"$script`"" -WorkingDirectory $PSScriptRoot -WindowStyle Hidden
Write-Host "Servidor iniciado en http://localhost:3000"
Start-Sleep -Seconds 1
Start-Process "http://localhost:3000"
