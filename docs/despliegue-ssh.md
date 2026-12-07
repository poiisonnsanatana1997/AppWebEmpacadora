# Despliegue en el servidor remoto (SSH)

Procedimiento para desplegar AppWebEmpacadora en el servidor Ubuntu compartido
(`deepsoft.mx`), usando el script `deploy-ssh.ps1` de la raíz del repositorio.

## Contexto del servidor

- El servidor aloja varias aplicaciones bajo un mismo dominio (`deepsoft.mx`),
  entre ellas `empacadora`, y todas comparten la configuración de nginx.
- La web de la empacadora **no está dockerizada**: nginx la sirve como build
  estático de React desde `/var/www/empacadora`, en la ruta `/empacadora/`.
- La API sí corre en Docker (API + PostgreSQL) detrás de
  `/apiempacadora/`. El despliegue de la web **no toca la API ni la
  configuración de nginx**.
- El host, el usuario y la clave SSH no se guardan en el repositorio: se
  obtienen de la documentación interna de acceso al servidor.

## Qué hace `deploy-ssh.ps1`

1. Comprueba que el host y la clave SSH estén configurados (ver
   [Configuración](#configuración)); si faltan, termina con un error sin
   construir ni conectar.
2. Construye la aplicación en local con `npm run build:prod` (usa
   `.env.production`, cuyo `VITE_APP_BASENAME=/empacadora` y
   `VITE_API_BASE_URL=https://deepsoft.mx/apiempacadora/api` ya coinciden con
   la configuración real del servidor).
3. Copia `dist/` a una carpeta temporal en el servidor (`/tmp/empacadora-deploy-<fecha>`)
   vía `scp`, sin tocar todavía `/var/www/empacadora`.
4. En el servidor: respalda el build actual en
   `/var/www/empacadora.backup-<fecha>` (mismo patrón que el respaldo manual
   previo) y sincroniza el contenido nuevo con
   `rsync -a --delete --chmod=D755,F644`, que también elimina los assets con
   hash antiguo que ya no correspondan al build nuevo.

   > **Nota:** el `--chmod=D755,F644` es obligatorio. El cliente `scp` de
   > Windows crea las carpetas remotas con permisos `700`; sin forzar el
   > permiso, `rsync -a` los copia tal cual a `/var/www/empacadora` y nginx
   > (usuario `www-data`) pierde el acceso de lectura, devolviendo `403`. Esto
   > ocurrió en el primer despliegue con este script (2026-09-14) y se
   > corrigió tanto en el servidor como en el script.
5. Verifica que la URL pública (`-VerifyUrl`, por defecto
   `https://deepsoft.mx/empacadora/`) responda.

No reinicia nginx: al ser archivos estáticos, no hace falta.

## Requisitos previos

- Node.js y dependencias instaladas (`npm ci`) en el repositorio local.
- Cliente OpenSSH de Windows disponible (`ssh` y `scp` en el `PATH`; viene
  incluido en Windows 10/11).
- Acceso a la clave privada SSH del servidor (fuera del repositorio).
- El usuario SSH del servidor ya tiene permisos sobre `/var/www/empacadora` y
  `sudo` sin contraseña solo se usa para crear el backup bajo `/var/www` (que
  pertenece a `root`).

## Configuración

El script no tiene host ni clave por defecto. Se indican de una de estas
formas:

| Dato | Parámetro | Variable de entorno |
|---|---|---|
| Host o IP del servidor | `-RemoteHost` | `EMPACADORA_SSH_HOST` |
| Ruta a la clave privada SSH | `-SshKeyPath` | `EMPACADORA_SSH_KEY` |

El parámetro tiene prioridad sobre la variable de entorno.

## Uso

Desde la raíz del repositorio:

```powershell
$env:EMPACADORA_SSH_HOST = '<host>'
$env:EMPACADORA_SSH_KEY = '<ruta a la clave privada>'
.\deploy-ssh.ps1
```

El script pide confirmación antes de sobrescribir el servidor. Parámetros
disponibles (ver también `Get-Help .\deploy-ssh.ps1 -Full`):

| Parámetro | Uso |
|---|---|
| `-SkipBuild` | Despliega el `dist/` ya existente sin reconstruir. |
| `-Force` | Omite la confirmación interactiva. |
| `-CreateBackup $false` | No respalda el build actual antes de sobrescribir. |
| `-SshKeyPath`, `-RemoteHost` | Clave y host (obligatorios si no están las variables de entorno). |
| `-RemoteUser`, `-RemotePort`, `-RemotePath` | Usuario (por defecto `ubuntu`), puerto (por defecto `22`) y ruta remota (por defecto `/var/www/empacadora`). |
| `-VerifyUrl` | URL que se consulta al final para verificar el despliegue. |

## Revertir un despliegue

El backup queda en el servidor en `/var/www/empacadora.backup-<fecha>`. Para
restaurarlo:

```bash
ssh -i <clave> -p 22 <usuario>@<host>
sudo rsync -a --delete /var/www/empacadora.backup-<fecha>/ /var/www/empacadora/
```

Los backups no se eliminan automáticamente; conviene revisar y limpiar los
más antiguos de vez en cuando (`/var/www/empacadora.backup-*`).

## Fuera de alcance

- Desplegar la API (`ApiEmpacadora`) — corre aparte en Docker.
- Cambiar la configuración de nginx — la ruta `/empacadora/` ya existe y no
  se modifica en un despliegue normal.
