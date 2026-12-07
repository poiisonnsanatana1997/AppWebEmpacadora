#Requires -Version 5.1
<#
.SYNOPSIS
    Despliega AppWebEmpacadora en el servidor remoto (build local + copia por SSH).

.DESCRIPTION
    Construye la aplicación localmente y sincroniza el resultado con /var/www/empacadora
    en el servidor, la ruta que nginx sirve en la URL pública de la web (parámetro VerifyUrl).
    Respalda el build anterior antes de sobrescribirlo, igual que el despliegue manual previo.

    El host y la clave SSH no tienen valor por defecto: se reciben por parámetro o por las
    variables de entorno EMPACADORA_SSH_HOST y EMPACADORA_SSH_KEY. Si faltan, el script
    termina con un error antes de construir o conectar.

    La sincronización fuerza permisos 755 en carpetas y 644 en archivos (--chmod en rsync):
    el cliente scp de Windows crea las carpetas remotas con permisos 700, y sin forzar el
    permiso nginx (www-data) no puede leer el contenido copiado.

    No modifica la configuración de nginx ni la API (contenedor Docker aparte); el servidor
    aloja además otras aplicaciones en el mismo dominio, por lo que el script solo toca
    la ruta indicada en RemotePath.

.PARAMETER SshKeyPath
    Ruta a la clave privada SSH. Sin valor por defecto: si no se indica, se toma de la
    variable de entorno EMPACADORA_SSH_KEY.

.PARAMETER RemoteHost
    Host o IP del servidor. Sin valor por defecto: si no se indica, se toma de la variable
    de entorno EMPACADORA_SSH_HOST.

.PARAMETER RemoteUser
    Usuario SSH (default: ubuntu).

.PARAMETER RemotePort
    Puerto SSH (default: 22).

.PARAMETER RemotePath
    Ruta en el servidor que sirve nginx para la web (default: /var/www/empacadora).

.PARAMETER VerifyUrl
    URL pública que se consulta al final para verificar el despliegue
    (default: https://deepsoft.mx/empacadora/).

.PARAMETER CreateBackup
    Crear backup del build actual en el servidor antes de sobrescribir (default: $true).

.PARAMETER SkipBuild
    Omitir 'npm run build:prod' y usar el contenido actual de dist/ (default: $false).

.PARAMETER Force
    Omitir la confirmación interactiva antes de sobrescribir el build remoto.

.EXAMPLE
    $env:EMPACADORA_SSH_HOST = '<host>'
    $env:EMPACADORA_SSH_KEY = '<ruta a la clave privada>'
    .\deploy-ssh.ps1
    Construye y despliega tomando el host y la clave de las variables de entorno.

.EXAMPLE
    .\deploy-ssh.ps1 -RemoteHost '<host>' -SshKeyPath '<ruta a la clave privada>' -SkipBuild -Force
    Despliega el contenido actual de dist/ sin volver a construir ni pedir confirmación.
#>

param(
    [Parameter(Mandatory=$false)]
    [string]$SshKeyPath = $env:EMPACADORA_SSH_KEY,

    [Parameter(Mandatory=$false)]
    [string]$RemoteHost = $env:EMPACADORA_SSH_HOST,

    [Parameter(Mandatory=$false)]
    [string]$RemoteUser = 'ubuntu',

    [Parameter(Mandatory=$false)]
    [int]$RemotePort = 22,

    [Parameter(Mandatory=$false)]
    [string]$RemotePath = '/var/www/empacadora',

    [Parameter(Mandatory=$false)]
    [string]$VerifyUrl = 'https://deepsoft.mx/empacadora/',

    [Parameter(Mandatory=$false)]
    [bool]$CreateBackup = $true,

    [Parameter(Mandatory=$false)]
    [bool]$SkipBuild = $false,

    [switch]$Force
)

$ErrorActionPreference = 'Stop'

# Variables
$ScriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$DistPath = Join-Path $ScriptPath 'dist'
$Timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$RemoteStaging = "/tmp/empacadora-deploy-$Timestamp"
$RemoteBackup = "$RemotePath.backup-$Timestamp"
$SshTarget = "${RemoteUser}@${RemoteHost}"

# Colores para output (misma convención que deploy-iis.ps1)
function Write-ColorOutput {
    param(
        [Parameter(Mandatory=$true)]
        [string]$Message,
        [Parameter(Mandatory=$false)]
        [ValidateSet('Success', 'Info', 'Warning', 'Error')]
        [string]$Type = 'Info'
    )
    switch ($Type) {
        'Success' { Write-Host "✓ $Message" -ForegroundColor Green }
        'Info'    { Write-Host "ℹ $Message" -ForegroundColor Cyan }
        'Warning' { Write-Host "⚠ $Message" -ForegroundColor Yellow }
        'Error'   { Write-Host "✗ $Message" -ForegroundColor Red }
    }
}

# Host y clave obligatorios: se comprueban antes de construir o conectar
$missing = @()
if ([string]::IsNullOrWhiteSpace($RemoteHost)) { $missing += 'host (-RemoteHost o variable de entorno EMPACADORA_SSH_HOST)' }
if ([string]::IsNullOrWhiteSpace($SshKeyPath)) { $missing += 'clave SSH (-SshKeyPath o variable de entorno EMPACADORA_SSH_KEY)' }
if ($missing.Count -gt 0) {
    Write-ColorOutput "Falta configurar: $($missing -join '; '). No se realizó ninguna conexión." -Type Error
    exit 1
}

# Banner
Write-Host "`n═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  DESPLIEGUE DE APPWEBEMPACADORA POR SSH" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

Write-ColorOutput "Destino: $SshTarget`:$RemotePort -> $RemotePath" -Type Info
Write-ColorOutput "Backup: $CreateBackup" -Type Info
Write-ColorOutput "Omitir build: $SkipBuild`n" -Type Info

if (-not (Test-Path (Join-Path $ScriptPath 'package.json'))) {
    Write-ColorOutput "No se encontró package.json en $ScriptPath. Ejecuta el script desde la raíz del repositorio." -Type Error
    exit 1
}

if (-not (Test-Path $SshKeyPath)) {
    Write-ColorOutput "No se encontró la clave SSH en $SshKeyPath" -Type Error
    exit 1
}

# Paso 1: Construcción de la aplicación
if (-not $SkipBuild) {
    Write-ColorOutput "PASO 1: Construyendo aplicación (npm run build:prod)..." -Type Info
    try {
        npm run build:prod
        if ($LASTEXITCODE -ne 0) { throw "Error en la construcción" }
        Write-ColorOutput "Construcción completada exitosamente`n" -Type Success
    }
    catch {
        Write-ColorOutput "Error al construir la aplicación: $_" -Type Error
        exit 1
    }
}
else {
    Write-ColorOutput "PASO 1: Omitiendo construcción (usando dist/ existente)`n" -Type Warning
}

if (-not (Test-Path (Join-Path $DistPath 'index.html'))) {
    Write-ColorOutput "No se encontró dist/index.html. Ejecuta 'npm run build:prod' o quita -SkipBuild." -Type Error
    exit 1
}

# Confirmación antes de tocar el servidor
if (-not $Force) {
    Write-Host ""
    $confirm = Read-Host "Se va a sobrescribir $RemotePath en $RemoteHost (con respaldo previo). ¿Continuar? (s/N)"
    if ($confirm -ne 's' -and $confirm -ne 'S') {
        Write-ColorOutput "Despliegue cancelado por el usuario." -Type Warning
        exit 0
    }
}

# Paso 2: Copiar el build al servidor (área temporal, sin tocar aún /var/www)
Write-ColorOutput "`nPASO 2: Copiando dist/ al servidor ($RemoteStaging)..." -Type Info
try {
    scp -i $SshKeyPath -P $RemotePort -r $DistPath "${SshTarget}:$RemoteStaging"
    if ($LASTEXITCODE -ne 0) { throw "scp devolvió código $LASTEXITCODE" }
    Write-ColorOutput "Copia al área temporal completada`n" -Type Success
}
catch {
    Write-ColorOutput "Error al copiar dist/ al servidor: $_" -Type Error
    exit 1
}

# Paso 3: Backup remoto + sincronización atómica en /var/www/empacadora
Write-ColorOutput "PASO 3: Respaldando y sincronizando en el servidor..." -Type Info

$backupCommand = if ($CreateBackup) { "sudo cp -a '$RemotePath' '$RemoteBackup' && echo 'Backup: $RemoteBackup'" } else { "echo 'Backup omitido'" }
$remoteScript = @"
set -e
$backupCommand
rsync -a --delete --chmod=D755,F644 '$RemoteStaging/' '$RemotePath/'
rm -rf '$RemoteStaging'
echo 'Sincronización remota completada.'
"@

try {
    ssh -i $SshKeyPath -p $RemotePort $SshTarget $remoteScript
    if ($LASTEXITCODE -ne 0) { throw "El script remoto devolvió código $LASTEXITCODE" }
    Write-ColorOutput "Sincronización completada`n" -Type Success
}
catch {
    Write-ColorOutput "Error durante el despliegue remoto: $_" -Type Error
    if ($CreateBackup) {
        Write-ColorOutput "El respaldo previo, si llegó a crearse, sigue en $RemoteBackup para restaurar manualmente." -Type Warning
    }
    exit 1
}

# Paso 4: Verificación HTTP
Write-ColorOutput "PASO 4: Verificando respuesta HTTP..." -Type Info
try {
    $response = Invoke-WebRequest -Uri $VerifyUrl -UseBasicParsing -TimeoutSec 15
    Write-ColorOutput "$VerifyUrl respondió $($response.StatusCode)" -Type Success
}
catch {
    Write-ColorOutput "No se pudo verificar $VerifyUrl automáticamente: $_" -Type Warning
}

Write-Host "`n═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-ColorOutput "Despliegue completado." -Type Success
if ($CreateBackup) {
    Write-ColorOutput "Respaldo anterior disponible en: $RemoteBackup" -Type Info
}
Write-Host "═══════════════════════════════════════════════════════════`n" -ForegroundColor Cyan
