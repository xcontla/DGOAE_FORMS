# DGOAE Forms

Formularios en línea de la Dirección General de Orientación y Atención Educativa (UNAM).

| Carpeta | Contenido |
|---|---|
| `backend/` | API: Node 24, Express 5, Mongoose 9. Ver [backend/README.md](backend/README.md) |
| `frontend/` | App web: React 19, Vite, MUI. Ver [frontend/README.md](frontend/README.md) |
| `deploy/` | Ejemplo de configuración de Nginx |
| `dgoae_forms/` | Frontend anterior (React 17 / CRA). **Obsoleto**: se borra cuando v2 esté en producción |

## Probar todo en local

```bash
cd backend && npm install && npm run sandbox
```

```bash
cd frontend && npm install && npm run dev
```

Con `VITE_DEV_LOGIN=true` en `frontend/.env.local` (ver frontend/README.md), abre `http://localhost:3001/dgoaeforms/` y elige un usuario de prueba.

Para probar con el login real de Auth0 (usuario y contraseña) usa `npm run sandbox:auth0` y `npm run dev:auth0`; ver frontend/README.md.

## Pasar a producción

1. Instala Node 24 en el servidor (puede convivir con otras versiones usando nvm).
2. Respalda MongoDB y ejecuta la migración (ver backend/README.md, sección «Migración»).
3. Configura `backend/.env` y arranca la API con pm2.
4. Compila el frontend y configura Nginx (`deploy/nginx.conf.example`).
5. Cambia la contraseña de MongoDB y el secreto de reCAPTCHA: estuvieron en el historial de git.
