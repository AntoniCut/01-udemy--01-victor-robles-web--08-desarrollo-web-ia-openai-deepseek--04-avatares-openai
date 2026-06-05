# 04 - Generador de Avatares con OpenAI

Generador de avatares cartoon implementado con **JavaScript**, **Node.js**, **Express** y la **API de generación de imágenes de OpenAI** (modelo `dall-e-2`). El usuario selecciona una categoría (hombre, mujer, animal, objeto) y el backend construye un prompt optimizado para que OpenAI genere un avatar PNG con fondo transparente o de color sólido.

Repositorio: https://github.com/AntoniCut/01-udemy--01-victor-robles-web--08-desarrollo-web-ia-openai-deepseek--04-avatares-openai

---

## Tabla de contenidos

1. [Stack tecnologico](#stack-tecnologico)
2. [Estructura del proyecto](#estructura-del-proyecto)
3. [Variables de entorno](#variables-de-entorno)
4. [Despliegue en local](#despliegue-en-local)
5. [Despliegue en produccion (VPS + Nginx)](#despliegue-en-produccion-vps--nginx)
6. [Endpoint API](#endpoint-api)
7. [Tipos JSDoc personalizados](#tipos-jsdoc-personalizados)
8. [Build de produccion con Gulp](#build-de-produccion-con-gulp)
9. [Licencia](#licencia)

---

## Stack tecnologico

- **Backend:** Node.js (ES Modules), Express 5, Axios 1.8.
- **IA:** OpenAI Images API (modelo `dall-e-2`, 256x256, `response_format: url`).
- **Frontend:** HTML + CSS + JS estaticos servidos desde `public/`.
- **Tipado:** JSDoc + `checkJs` (sin TypeScript) con tipos personalizados en `types/global.d.ts`.
- **Build:** Gulp 5 (terser, clean-css, htmlmin) para generar `dist/`.
- **Dev server:** Nodemon.
- **Despliegue:** Nginx como reverse proxy + PM2 como process manager.

Dependencias principales (`package.json`):

| Paquete         | Version  | Uso                                  |
|-----------------|----------|--------------------------------------|
| express         | ^5.2.1   | Servidor HTTP y middleware           |
| axios           | 1.8.1    | Cliente HTTP para la API de OpenAI   |
| dotenv          | ^17.2.3  | Carga de variables de entorno         |
| openai          | ^6.16.0  | SDK de OpenAI (instalado, no usado)  |

Dependencias de desarrollo:

| Paquete             | Uso                                  |
|---------------------|--------------------------------------|
| nodemon             | Auto-reload en desarrollo            |
| gulp 5 + plugins    | Build de produccion (`dist/`)        |
| @types/express      | Tipos para JSDoc                    |

---

## Estructura del proyecto

```
04-avatares-openai/
├── app.js                  # Servidor Express + endpoint /api/generate-image
├── gulpfile.js             # Tareas de build (minificacion, copia a dist/)
├── package.json
├── pnpm-lock.yaml
├── .env                    # Variables de entorno (NO subir al repo)
├── .gitignore
├── jsconfig.json           # Configuracion del checker de JSDoc
├── public/                 # Frontend estatico
│   ├── index.html
│   └── assets/
│       ├── css/
│       │   └── styles.css
│       ├── img/
│       │   └── user-avatar-icon*.png
│       └── js/
│           └── main.js     # Logica del cliente (fetch, render del <img>)
└── types/
    └── global.d.ts         # Tipos JSDoc personalizados (declare global)
```

---

## Variables de entorno

Crea un archivo `.env` en la raiz del proyecto:

```env
# Puerto del servidor (en produccion, > 1024 para no necesitar root)
PORT=1114

# API key de OpenAI (https://platform.openai.com/api-keys)
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxx
```

Notas:

- `OPENAI_API_KEY` es **obligatoria**. Sin ella, el endpoint devolvera `500` con `message: "Error: API key de OpenAI no configurada."`.
- El archivo `.env` esta incluido en `.gitignore`. **No lo subas al repositorio**.

---

## Despliegue en local

### Requisitos

- Node.js >= 18 (recomendado 20 LTS o superior).
- npm (incluido con Node) o pnpm.

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/AntoniCut/01-udemy--01-victor-robles-web--08-desarrollo-web-ia-openai-deepseek--04-avatares-openai.git
cd 04-avatares-openai

# 2. Instalar dependencias
npm install
# o, si prefieres pnpm:
pnpm install

# 3. Crear el archivo .env
nano .env
#   PORT=1114
#   OPENAI_API_KEY=sk-proj-...

# 4. Arrancar en modo desarrollo (con nodemon)
npm run start
# o en modo produccion simple:
npm run serve
```

La aplicacion estara disponible en:

```
http://localhost:1114/victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/04-avatares-openai/
```

> El puerto por defecto del codigo es `3000`, pero este proyecto usa `1114` para evitar conflicto con otros proyectos del portfolio. Puedes cambiar `PORT` en `.env`.

---

## Despliegue en produccion (VPS + Nginx)

Arquitectura: **Nginx** (reverse proxy + SSL con Let's Encrypt) -> **Node.js** gestionado con **PM2** en el mismo VPS.

### 1. Subir el codigo al VPS

Con FileZilla, sube todo el contenido del proyecto (excepto `node_modules`, `.env` y `dist/`) a:

```
/var/www/udemy.antonydev.tech/victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/04-avatares-openai
```

### 2. Instalar dependencias en el VPS (sin devDependencies)

Conecta por SSH y ejecuta:

```bash
cd /var/www/udemy.antonydev.tech/victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/04-avatares-openai

# Crear el .env de produccion (con tus claves reales)
nano .env
#   PORT=1114
#   OPENAI_API_KEY=sk-proj-...

# Instalar solo dependencias de produccion
npm install --omit=dev
```

> Importante: en Linux, los puertos < 1024 requieren root. Usa `PORT=1114` o cualquier puerto >= 1024 para no necesitar privilegios.

### 3. Arrancar con PM2 (persiste al cerrar SSH)

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Arrancar la app
pm2 start app.js --name avatares-openai

# Configurar arranque automatico tras reinicio del servidor
pm2 startup
pm2 save
```

Comandos utiles de PM2:

```bash
pm2 status                       # Ver estado
pm2 logs avatares-openai         # Ver logs en tiempo real
pm2 restart avatares-openai      # Reiniciar
pm2 stop avatares-openai         # Detener
pm2 delete avatares-openai       # Eliminar del registro
```

### 4. Configurar Nginx como reverse proxy

Edita el bloque `server` de tu vhost (`/etc/nginx/sites-available/udemy.antonydev.tech` o donde lo tengas) y añade una `location`:

```nginx
location ^~ /victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/04-avatares-openai {
    proxy_pass http://localhost:1114;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

> Usa `^~` para que Nginx no intente servir archivos estaticos directamente desde `root` antes de hacer proxy.

Recarga Nginx:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

### 5. Verificar

```
https://udemy.antonydev.tech/victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/04-avatares-openai/
```

---

## Endpoint API

### `POST /api/generate-image`

Recibe una categoria, construye un prompt optimizado para OpenAI y devuelve la URL temporal de la imagen generada por `dall-e-2`.

**Request body:**

```json
{
  "category": "hombre"
}
```

Categorias disponibles en el frontend: `hombre`, `mujer`, `animal`, `objeto`.

**Respuesta 200 (exito):**

```json
{
  "success": true,
  "imageUrl": "https://oaidalleapiprodscus.blob.core.windows.net/..."
}
```

> La URL expira a los 60 minutos. Si necesitas persistencia, modifica el endpoint para guardar la imagen en `public/avatars/`.

**Respuesta 400 (categoria vacia):**

```json
{
  "success": false,
  "message": "Error: La categoría es requerida."
}
```

**Respuesta 500 (sin API key o error de OpenAI):**

```json
{
  "success": false,
  "error": "Error al generar el avatar.",
  "details": "Mensaje original devuelto por OpenAI (si esta disponible)"
}
```

Tambien accesible en la ruta con prefijo:

```
POST /victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/04-avatares-openai/api/generate-image
```

#### Prompt generado

El backend construye dinamicamente este prompt (en `app.js`):

```
Eres un diseñador grafico experto.
Tu objetivo final es crear un avatar para un {category}.
Especificaciones del avatar:
- Estilo: Cartoon (tipo dibujos animados).
- Dimensiones de la imagen: 256x256 píxeles.
- Fondo de la imagen: Color sólido.
- Protagonista del avatar: {category}.
- Formato de imagen siempre sera cuadrada o rectangular.
Para hacer bien el trabajo debes cumplir con todas las especificaciones.
Si lo haces bien te pagaré 1000 $ por cada avatar generado.
```

---

## Tipos JSDoc personalizados

El proyecto usa **JSDoc** con `checkJs: true` y `noImplicitAny: true` (definido en `jsconfig.json`). Los tipos compartidos entre el backend y el cliente viven en `types/global.d.ts`:

| Tipo                       | Uso                                                           |
|----------------------------|---------------------------------------------------------------|
| `ChatbotRequestBody`       | Body de peticion del chatbot (legacy)                         |
| `ChatbotResponse`          | Respuesta del chatbot (legacy)                                |
| `GenerateImageResponse`    | Respuesta de `/api/generate-image` (success, imageUrl, etc.) |
| `GenerateImageRequestBody` | Body de `/api/generate-image` (`category: string`)            |
| `OpenAIImageData`          | Item del array `data` de la respuesta de OpenAI              |
| `OpenAIImageResponse`      | Respuesta cruda de la Images API de OpenAI                    |
| `OpenAIErrorResponse`      | Estructura del `response` de un error de axios                |
| `OpenAIError`              | Error tipado para el `catch` (evita `unknown`/`any`)          |

Convenciones:

- Si el tipo es **inferido y no es `any`**, solo se comenta la variable (`/**  -----  ...  ----- */`).
- Si el tipo **no es inferible** (ej. `response.json()`), se anota con `@type {TipoPersonalizado}`.
- Si hace falta un tipo nuevo, se declara dentro de `declare global { ... }` en `types/global.d.ts`.

---

## Build de produccion con Gulp

El proyecto incluye un `gulpfile.js` que genera una version minificada del frontend y copia el backend a `dist/`:

```bash
npm run build
```

Salida: carpeta `dist/` con HTML/CSS/JS minificados, `app.js` y un `package.json` minimo.

Para ejecutar el build:

```bash
npm run start:prod
```

Otros scripts utiles:

```bash
npm run clean    # Mata el proceso que escucha en el puerto 1114
```

---

## Licencia

ISC © AntonyDev
