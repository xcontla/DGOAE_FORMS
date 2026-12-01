# DGOAE Forms — Frontend (v2)

React 19 · Vite · MUI · React Router · Auth0 SPA SDK v2.

## Desarrollo

```bash
cp .env.example .env.local   # dominio y Client ID de Auth0, llave de sitio de reCAPTCHA
npm install
npm run dev                  # http://localhost:3001/dgoaeforms/
```

Vite reenvía `/apiforms` al backend en `127.0.0.1:9000`.

Para probar sin Auth0 ni base de datos, arranca el entorno local del backend (`npm run sandbox` en `backend/`) y pon esto en `.env.local`:

```bash
VITE_AUTH0_DOMAIN=sandbox.invalid
VITE_AUTH0_CLIENT_ID=sandbox
VITE_DEV_LOGIN=true
```

Así, en la página de inicio, el botón de Auth0 se reemplaza por una lista de usuarios de prueba (`demo@unam.mx` es administrador y tiene formularios de ejemplo). El login de prueba solo existe con `npm run dev`: el build de producción no lo incluye.

### Probar el login real de Auth0 en local

1. En Auth0, en la aplicación, agrega `http://localhost:3001/dgoaeforms/` a **Allowed Callback URLs**, **Allowed Logout URLs** y **Allowed Web Origins**.
2. Crea `frontend/.env.auth0.local` con `VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID` y `VITE_DEV_LOGIN=false`.
3. Crea `backend/.env.sandbox` a partir de `backend/.env.sandbox.example` con el mismo dominio y Client ID.
4. Arranca `npm run sandbox:auth0` en `backend/` y `npm run dev:auth0` aquí.

En este modo no hay usuarios de prueba: se entra con usuario y contraseña de Auth0, igual que en producción.

```bash
npm test        # Vitest
npm run lint    # ESLint
npm run build   # genera dist/ para producción
```

## Producción

1. Pon los valores reales en `.env.production.local` y ejecuta `npm run build`.
2. Copia `dist/` a la carpeta que sirve Nginx (ver `../deploy/nginx.conf.example`).

En Auth0 hay que registrar `https://dgoae.digitaloe.unam.mx/dgoaeforms/` en:
- **Allowed Callback URLs**
- **Allowed Logout URLs**
- **Allowed Web Origins**

## Notas

- Las variables `VITE_*` son **públicas**: quedan dentro del JavaScript. Nunca pongas ahí secretos.
- Las respuestas se cifran en el servidor. El frontend ya no maneja llaves.
- Las páginas privadas se cargan por separado, así que quien solo responde un formulario no las descarga.
