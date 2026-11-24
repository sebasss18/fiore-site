# Fioré Joyería

Sitio de joyería con catálogo editable, panel privado y despliegue en Vercel.

## Preparar el proyecto

1. Crea un proyecto en Vercel e importa este repositorio. Confirma que el **Framework Preset** sea **Next.js** y deja **Output Directory** en la configuración predeterminada (sin override); no uses `public`, porque esa carpeta solo contiene archivos estáticos y no incluye las páginas ni las funciones del servidor.
2. Conecta una base de datos Neon al proyecto desde **Storage → Create Database** en Vercel. Vercel agregará `DATABASE_URL`; usa la URL con pooler que proporciona la integración.
3. En **Storage → Create Storage**, crea un almacenamiento **Blob** público y conéctalo al proyecto. La conexión usa OIDC para autenticar las cargas; no requiere `BLOB_READ_WRITE_TOKEN`.
4. En **Settings → Environment Variables**, agrega:
   - `AUTH_SECRET`: secreto aleatorio para las sesiones. Puedes generarlo con `openssl rand -base64 32`.
   - `ADMIN_SETUP_KEY`: clave temporal y aleatoria para autorizar la creación inicial de la cuenta. Puedes generarla con `openssl rand -base64 32`.
   - `DATABASE_URL` debe estar disponible en Production, Preview y Development. En la conexión de Blob, incluye Development si también cargarás imágenes en local.
5. Despliega el proyecto y abre `/setup`. Ingresa el correo y la contraseña que usarás para administrar la página, junto con `ADMIN_SETUP_KEY`.
6. Después de crear la cuenta, elimina `ADMIN_SETUP_KEY` de las variables de Vercel. La cuenta seguirá funcionando; el registro ya queda cerrado porque el usuario se guarda en Neon.

Solo puede existir una cuenta de administración. Su correo y su contraseña (guardada como hash scrypt) se almacenan en la tabla `admin_users` de Neon. No hay registro público; Auth.js valida el acceso contra esa cuenta y mantiene la sesión durante siete días.

## Desarrollo local

Instala dependencias y crea `.env.local` con `AUTH_SECRET`, `ADMIN_SETUP_KEY` y `DATABASE_URL`. Conecta Blob también al entorno Development y ejecuta `vercel env pull .env.local` para obtener las variables de OIDC y Blob:

```bash
npm install
npm run dev
```

Abre `/login` para iniciar sesión y `/admin` para gestionar el catálogo. Las imágenes se cargan desde el panel a Vercel Blob; se aceptan JPG, PNG y WebP de hasta 5 MB.

## Administración

El panel permite agregar, editar y eliminar productos. Para cada uno se puede cambiar el nombre, precio en MXN, foto, descripción y cantidad disponible. Los cambios se guardan en Neon y aparecen en la página pública.

Las rutas están organizadas en los grupos `(public)` y `(admin)` de App Router; los nombres entre paréntesis no forman parte de la URL.
