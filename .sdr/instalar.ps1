<#
    Compila el plugin y lo copia a la carpeta de SDR#.
    Uso: pwsh .sdr\instalar.ps1 -SdrSharp D:\SDR\SDRSharp
#>
param([Parameter(Mandatory)][string]$SdrSharp)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path "$SdrSharp\SDRSharp.exe")) { throw "No está SDRSharp.exe en $SdrSharp" }
if (-not (Test-Path "$PSScriptRoot\refs\SDRSharp.Common.dll")) { throw 'Faltan las bibliotecas de SDR# en .sdr\refs (ver README)' }
if (Get-Process SDRSharp -ErrorAction SilentlyContinue) { throw 'Cierra SDR# antes de instalar el plugin' }

dotnet build "$PSScriptRoot\Plugin" -c Release -v q --nologo
if ($LASTEXITCODE) { throw 'No se pudo compilar el plugin' }

$destino = "$SdrSharp\Plugins\Radioescucha"
New-Item -ItemType Directory -Force $destino | Out-Null
Copy-Item "$PSScriptRoot\Plugin\bin\Release\net7.0-windows\SDRSharp.Radioescucha.dll" $destino
Write-Output "Instalado en $destino. Abre SDR# y ve a Plugins > Radioescucha para copiar la clave."
