# DGOAE Forms — API (v2)

Node 24 · Express 5 · Mongoose 9 (MongoDB 6.0+) · sesión propia con cookie httpOnly.

## Desarrollo

```bash
cp .env.example .env        # y llena los valores (NODE_ENV=development)
npm install
npm run dev                 # http://127.0.0.1:9000
npm test                    # usa un MongoDB 6.0.6 en memoria
```

## Seguridad

- **Inicio de sesión:** el frontend entra con Auth0 y envía el ID token a `POST /auth/session`. El backend verifica la firma con las llaves públicas de Auth0 (además del emisor, la audiencia y la vigencia) y crea su propia sesión en una cookie `httpOnly`. Para cambiar de proveedor solo hay que reemplazar `src/auth/providers.js`.
- **Acceso:** entran los correos de `ALLOWED_EMAIL_DOMAINS`, incluidos subdominios (`@unam.mx`, `@comunidad.unam.mx`, …), y los de la lista de permitidos (pantalla «Usuarios y acceso» en la app, o `npm run allowlist` en el servidor). Solo quienes estén en `ADMIN_EMAILS` pueden administrarla; ese rol se define en el `.env`.
- **Dueños:** cada operación sobre un formulario verifica que pertenezca al usuario en sesión.
- **Cifrado:** si el formulario está cifrado, el servidor cifra las respuestas con AES-256-GCM (`ENCRYPTION_KEY`). La llave nunca llega al navegador.
- **reCAPTCHA:** se verifica en el servidor al recibir cada respuesta.
- **CSRF:** toda petición que modifica datos debe incluir el encabezado `X-Requested-With`.
- **Límite de envíos:** 30 por IP cada 10 minutos en el endpoint público.

## API

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/session` | `{ idToken }` → crea la sesión |
| GET | `/auth/me` | Usuario en sesión |
| POST | `/auth/logout` | Cierra la sesión |
| GET | `/forms` | Mis formularios (con `responseCount`) |
| PUT | `/forms/:id` | Crea o actualiza `{ name, description, isEncrypted, questions }` |
| GET | `/forms/:id` | Formulario y `shareUrl` |
| DELETE | `/forms/:id` | Borra el formulario y sus respuestas |
| POST | `/forms/:id/duplicate` | Duplica el formulario |
| PATCH | `/forms/:id/status` | `{ enabled }` |
| GET | `/forms/:id/responses` | Respuestas descifradas: `{ columns, submissions }` |
| GET | `/forms/:id/responses.xlsx` | Descarga en Excel |
| GET | `/public/forms/:publicId` | Formulario para responder |
| POST | `/public/forms/:publicId/responses` | `{ answers: { [questionId]: valor }, captchaToken }` |
| GET/POST/DELETE | `/admin/allowed-emails` | Lista de correos permitidos (solo admins) |

## Migración desde la versión anterior

1. **Respalda la base de datos**:
   ```bash
   mongodump --uri="$MONGO_URI" --out=respaldo-antes-v2
   ```
2. En `.env` define `ENCRYPTION_KEY` (nueva, `npm run genkey`) y `LEGACY_ENCRYPT_KEY` (el valor anterior de `REACT_APP_ENCRIPT_KEY`). **Respalda `ENCRYPTION_KEY`** fuera del servidor.
3. Simula la migración y revisa el reporte (respuestas a crear, errores de descifrado, dueños externos):
   ```bash
   npm run migrate
   ```
4. Aplícala:
   ```bash
   npm run migrate -- --apply --allow-external-owners
   ```
   `--allow-external-owners` agrega a la lista de permitidos a los dueños actuales con correo no institucional.
5. Comprueba en la app que las respuestas se vean bien. Después borra `LEGACY_ENCRYPT_KEY` del `.env`.

La migración no modifica `allaccesses` ni `responses`, que quedan como respaldo, y se puede ejecutar varias veces sin duplicar nada. Los enlaces públicos anteriores siguen funcionando porque `publicId` conserva el `gid`.

## Producción

- Node 24 con pm2: `pm2 start ecosystem.config.cjs` (define `NODE24_BIN` si Node 24 no es la versión por defecto).
- Ejemplo de Nginx en `../deploy/nginx.conf.example`: Nginx sirve el frontend y pasa `/apiforms/` a Node.
