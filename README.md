# Fioré Joyería

Sitio de joyería con catálogo editable, panel privado y despliegue en Vercel.

## Preparar el proyecto

1. Crea un proyecto en Vercel e importa este repositorio.
2. Conecta una base de datos Neon al proyecto desde **Storage → Create Database** en Vercel. Vercel agregará `DATABASE_URL`; usa la URL con pooler que proporciona la integración.
3. En **Storage → Create Storage**, crea un almacenamiento **Blob** público y activa la variable `BLOB_READ_WRITE_TOKEN` para el proyecto.
4. En **Settings → Environment Variables**, agrega:
   - `AUTH_SECRET`: secreto aleatorio para las sesiones. Puedes generarlo con `openssl rand -base64 32`.
   - `ADMIN_EMAIL`: correo de la única cuenta administradora.
   - `ADMIN_PASSWORD`: contraseña larga y única para esa cuenta.
   - `DATABASE_URL` y `BLOB_READ_WRITE_TOKEN` deben estar disponibles en Production, Preview y Development.
5. Despliega el proyecto. La tabla y los productos iniciales se crean automáticamente al abrir la página por primera vez.

No existe registro público ni otros usuarios: el acceso se controla únicamente con `ADMIN_EMAIL` y `ADMIN_PASSWORD`. La sesión de Auth.js dura siete días.

## Desarrollo local

Instala dependencias y crea `.env.local` con las mismas variables anteriores (puedes vincular el proyecto con Vercel y ejecutar `vercel env pull .env.local`):

```bash
npm install
npm run dev
```

Abre `/login` para iniciar sesión y `/admin` para gestionar el catálogo. Las imágenes se cargan desde el panel a Vercel Blob; se aceptan JPG, PNG y WebP de hasta 5 MB.

## Administración

El panel permite agregar, editar y eliminar productos. Para cada uno se puede cambiar el nombre, precio en MXN, foto, descripción y cantidad disponible. Los cambios se guardan en Neon y aparecen en la página pública.

Las rutas están organizadas en los grupos `(public)` y `(admin)` de App Router; los nombres entre paréntesis no forman parte de la URL.
