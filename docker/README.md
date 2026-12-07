# Empacadora local con Docker

Este despliegue levanta una instancia local e independiente de PostgreSQL, la API
en ASP.NET Core y la aplicación web servida por nginx. No utiliza la cadena de
conexión configurada para otros entornos.

## Requisitos

- Docker Desktop iniciado.
- Los dos repositorios clonados como carpetas hermanas, porque Compose construye
  la API desde `../../ApiEmpacadora`:

  ```text
  <carpeta>/
    AppWebEmpacadora/   (este repositorio; Compose en docker/)
    ApiEmpacadora/
  ```

- Un archivo `docker/.env` creado a partir de `docker/.env.example`. Es
  **obligatorio**: `POSTGRES_PASSWORD` y `JWT_KEY` no tienen valor por defecto y
  Compose se detiene indicando la variable que falta. `docker/.env` no se
  versiona ni entra en la imagen de la web.

| Variable | Obligatoria | Uso |
|---|---|---|
| `POSTGRES_PASSWORD` | Sí | Contraseña de la base local. |
| `JWT_KEY` | Sí | Clave de firma de los tokens de la API (al menos 32 caracteres). |
| `WEB_PORT` | No | Puerto de la web en el equipo (por defecto `3000`). |
| `API_PORT` | No | Puerto de la API en el equipo (por defecto `5000`). |

## Inicio

Desde la raíz de este repositorio:

```powershell
Copy-Item docker/.env.example docker/.env   # y completar los valores
docker compose -f docker/docker-compose.yml up --build -d
```

Accesos (con los puertos por defecto):

- Aplicación web: `http://localhost:3000` (nginx reenvía `/api` a la API).
- API y Swagger: `http://localhost:5000/swagger`

La API aplica sus migraciones únicamente cuando
`Database__ApplyMigrationsOnStartup=true`, que Compose habilita para este entorno
local. Los datos de PostgreSQL y los archivos subidos permanecen en volúmenes de
Docker.

## Detener o reiniciar

```powershell
docker compose -f docker/docker-compose.yml down
docker compose -f docker/docker-compose.yml up -d
```

`down` conserva los datos. Para eliminar también los datos locales, usar
`docker compose -f docker/docker-compose.yml down --volumes`.
