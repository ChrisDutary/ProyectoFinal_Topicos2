# Guía de configuración · VacuPet

Guía paso a paso para dejar funcionando VacuPet en tu computadora y publicarla en Internet.
No necesitas experiencia previa con estos servicios: sigue las secciones en orden.

> Los nombres de botones y menús pueden cambiar un poco con el tiempo. Si no encuentras uno
> exactamente igual, busca la opción con un nombre parecido.

## Índice

0. [Antes de empezar: llaves secretas](#0-antes-de-empezar-llaves-secretas)
1. [Clerk (inicio de sesión)](#1-clerk-inicio-de-sesión)
2. [Supabase (base de datos)](#2-supabase-base-de-datos)
3. [Archivo `.env.local`](#3-archivo-envlocal)
4. [Vercel (publicar la app)](#4-vercel-publicar-la-app)
5. [Clerk en producción (dominio de Vercel)](#5-clerk-en-producción-dominio-de-vercel)
6. [SonarCloud (calidad del código)](#6-sonarcloud-calidad-del-código)
7. [Lista de verificación final](#7-lista-de-verificación-final)

---

## 0. Antes de empezar: llaves secretas

Vas a manejar varias "llaves" (textos largos que dan acceso a tus servicios). Algunas son públicas y
otras son **secretas**:

| Llave | ¿Secreta? | Dónde se usa |
|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (`pk_test_…` / `pk_live_…`) | No | `.env.local`, Vercel |
| `CLERK_SECRET_KEY` (`sk_test_…` / `sk_live_…`) | **SÍ** | `.env.local`, Vercel |
| `NEXT_PUBLIC_SUPABASE_URL` (`https://xxxx.supabase.co`) | No | `.env.local`, Vercel |
| `SUPABASE_SERVICE_ROLE_KEY` (service_role / `sb_secret_…`) | **SÍ — la más peligrosa** | `.env.local`, Vercel |
| `SONAR_TOKEN` | **SÍ** | Secret de GitHub |

**Reglas de oro**

- **Nunca** pegues una llave secreta en un chat (incluido el chat con la IA), en un correo, en una captura
  del informe ni en ningún archivo que se suba a GitHub.
- Las llaves secretas solo van en: `.env.local` (tu PC, ya ignorado por git), las variables de entorno de
  Vercel y los *secrets* de GitHub.
- La `service_role` de Supabase **salta toda la seguridad de la base**: quien la tenga puede leer y
  borrar todo. Si crees que se filtró, ve a Supabase y **regénerala** de inmediato (y actualízala en
  `.env.local` y Vercel). Lo mismo con `CLERK_SECRET_KEY` y `SONAR_TOKEN`.
- El repositorio es **público**: antes de hacer `git push`, revisa con `git status` que no aparezca
  `.env.local`.

---

## 1. Clerk (inicio de sesión)

Clerk maneja el registro, el inicio de sesión y las sesiones de usuario.

1. Entra a <https://dashboard.clerk.com> y crea una cuenta (puedes usar "Continue with GitHub").
2. Pulsa **Create application**.
   - **Application name:** `VacuPet`.
   - **Sign-in options / métodos de acceso:** activa **Email** y, si quieres, **Google**.
     (Con email Clerk envía un código de verificación; Google es el más rápido para probar.)
   - Pulsa **Create application**.
3. Clerk muestra la pantalla de inicio rápido. Ve a **Configure → API Keys** (o "API keys" en el menú).
4. Copia las dos llaves de la instancia de **Development**:
   - **Publishable key** → `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (empieza con `pk_test_`).
   - **Secret key** → `CLERK_SECRET_KEY` (empieza con `sk_test_`). **Secreta.** Pulsa el ícono del ojo o
     de copiar; no la muestres en pantalla al grabar o tomar capturas.
5. (Opcional) En **Customization / Localization** puedes dejar el idioma por defecto: la app ya carga la
   traducción al español desde el código.

> **Modo "keyless":** en desarrollo, si dejas las llaves de Clerk vacías, Clerk genera llaves temporales
> automáticamente y te muestra un aviso para "reclamar" la aplicación. Sirve para probar, pero para
> desplegar en Vercel necesitas llaves reales.

La configuración de producción (dominio de Vercel) se hace **después** de desplegar: ver la
[sección 5](#5-clerk-en-producción-dominio-de-vercel).

---

## 2. Supabase (base de datos)

Supabase aloja la base de datos PostgreSQL y el almacenamiento de fotos.

### 2.1 Crear el proyecto

1. Entra a <https://supabase.com/dashboard> y crea una cuenta (con GitHub es lo más simple).
2. Si te lo pide, crea una **Organization** (plan **Free**).
3. Pulsa **New project**:
   - **Name:** `vacupet`.
   - **Database password:** pulsa *Generate a password* y guárdala en un lugar seguro (gestor de
     contraseñas). La app no la necesita, pero es la contraseña maestra de la base.
   - **Region:** **East US (North Virginia)** — la más cercana a Panamá.
   - Pulsa **Create new project** y espera 1–2 minutos a que termine.

### 2.2 Ejecutar la migración (crear tablas)

1. En el menú de la izquierda abre **SQL Editor**.
2. Pulsa **New query** (o "+").
3. Abre en tu editor el archivo `supabase/migrations/0001_esquema_inicial.sql`, copia **todo** su
   contenido y pégalo en el editor de Supabase.
4. Pulsa **Run** (o `Ctrl + Enter`). Debe aparecer *"Success. No rows returned"*.
   - Ejecútalo **una sola vez**. Si lo corres de nuevo verás errores de "already exists": no pasa nada,
     la base ya quedó creada.

### 2.3 Verificar

1. **Table Editor:** deben aparecer tres tablas:
   - `catalogo_vacunas` → con **10 filas** (6 de perro y 4 de gato).
   - `mascotas` → vacía.
   - `vacunas_aplicadas` → vacía.
2. Cada tabla debe mostrar la etiqueta **RLS enabled** (o un candado). Es correcto que **no tengan
   políticas**: así nadie puede acceder con la llave pública; solo nuestro servidor.
   Supabase puede mostrar un aviso "RLS enabled but no policies" — es intencional.
3. **Storage:** debe existir el bucket **`fotos-mascotas`** marcado como **privado** (no "Public").

### 2.4 Obtener la URL y la llave secreta

1. Ve a **Project Settings** (engranaje) → **Data API** (o **API**):
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL` (ej. `https://abcdxyz.supabase.co`).
2. Ve a **Project Settings → API Keys**:
   - Si ves la pestaña de llaves nuevas, usa la **Secret key** (`sb_secret_…`).
   - Si ves las llaves "legacy", usa **`service_role`** (pulsa *Reveal*).
   - Cualquiera de las dos va en `SUPABASE_SERVICE_ROLE_KEY`. **Secreta.**
   - **No** uses la llave `anon` / *publishable*: la app no la necesita.

---

## 3. Archivo `.env.local`

1. En la carpeta del proyecto, copia el archivo de ejemplo:
   ```bash
   cp .env.example .env.local
   ```
   (En Windows también puedes copiarlo desde el Explorador y renombrarlo a `.env.local`.)
2. Ábrelo y completa los valores (sin comillas ni espacios alrededor del `=`):
   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxx
   CLERK_SECRET_KEY=sk_test_xxxxxxxx
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard
   NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard
   NEXT_PUBLIC_SUPABASE_URL=https://abcdxyz.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=sb_secret_xxxxxxxx
   ```
3. Arranca la app:
   ```bash
   npm install
   npm run dev
   ```
4. Abre <http://localhost:3000>, regístrate y entra al dashboard.
5. Comprueba que `.env.local` **no** aparece en `git status`. Si apareciera, no hagas commit y avisa.

> Si cambias `.env.local` con la app encendida, detén `npm run dev` (`Ctrl + C`) y vuelve a iniciarlo.

---

## 4. Vercel (publicar la app)

1. Entra a <https://vercel.com> y crea una cuenta con **Continue with GitHub** (plan **Hobby**, gratis).
2. Pulsa **Add New… → Project**.
3. En *Import Git Repository* busca **`ProyectoFinal_Topicos2`** y pulsa **Import**.
   - Si no aparece, pulsa *Adjust GitHub App Permissions* y da acceso a ese repositorio.
4. Vercel detecta **Next.js** automáticamente. No cambies *Build Command* ni *Output Directory*.
5. Abre **Environment Variables** y agrega **una por una** las 8 variables de tu `.env.local`
   (nombre exacto y valor). Truco: puedes pegar el contenido completo del `.env.local` en el primer
   campo y Vercel las separa solas.
6. Pulsa **Deploy** y espera (2–4 minutos). Al terminar verás la URL pública, por ejemplo
   `https://proyecto-final-topicos2.vercel.app`.
7. Desde ahora, cada `git push` a `main` vuelve a desplegar automáticamente.

> Si cambias una variable en Vercel (**Settings → Environment Variables**), haz un **Redeploy** desde la
> pestaña *Deployments* para que se aplique.

Anota la URL en el `README.md`, sección **Demo**.

---

## 5. Clerk en producción (dominio de Vercel)

Las llaves `pk_test_` / `sk_test_` (instancia **Development**) **funcionan en Vercel** para una demo:
es la opción recomendada para el proyecto del curso, porque no exige dominio propio.
Clerk mostrará un pequeño aviso de "Development mode"; es normal.

Para que el inicio de sesión funcione desde la URL de Vercel:

1. En Clerk, revisa **Configure → Domains** / **Paths** y confirma que las rutas de inicio de sesión
   coinciden con `/sign-in` y `/sign-up`.
2. Si usas Google como método de acceso en desarrollo, funciona sin configuración extra
   (Clerk usa sus propias credenciales compartidas).

**Opcional · instancia de producción** (solo si tienes un dominio propio, p. ej. `vacupet.com`):

1. En Clerk, arriba, cambia de *Development* a **Production** → *Create production instance*.
2. Indica tu dominio y agrega en tu proveedor DNS los registros **CNAME** que Clerk te muestra
   (en **Domains**). Espera a que todos aparezcan verificados.
3. Copia las nuevas llaves `pk_live_…` y `sk_live_…` y reemplázalas en Vercel (entorno *Production*).
4. Para Google en producción, Clerk exige tus propias credenciales OAuth de Google Cloud.
5. Haz **Redeploy** en Vercel.

> Clerk no permite usar un dominio `*.vercel.app` como dominio de producción; por eso, sin dominio
> propio, se queda con la instancia de desarrollo.

---

## 6. SonarCloud (calidad del código)

SonarCloud analiza el código (bugs, code smells, duplicados, cobertura) cada vez que se ejecuta el CI.
El workflow `.github/workflows/ci.yml` ya está preparado: **solo falta crear el token**.
Mientras no exista el secret `SONAR_TOKEN`, el CI se ejecuta igual y simplemente omite ese paso.

### 6.1 Importar el proyecto

1. Entra a <https://sonarcloud.io> y pulsa **Log in → GitHub**. Autoriza la aplicación.
2. Pulsa **+ → Analyze new project** (o *Import an organization* si es la primera vez).
   - Al crear la organización, elige tu cuenta de GitHub `ChrisDutary`, plan **Free** (repos públicos).
   - Verifica que la **Organization key** sea **`chrisdutary`** (es la que usa `sonar-project.properties`).
3. Selecciona el repositorio **`ProyectoFinal_Topicos2`** y pulsa **Set Up**.
   - La **Project key** debe ser **`ChrisDutary_ProyectoFinal_Topicos2`**. Si SonarCloud propone otra,
     ajusta `sonar-project.properties` para que coincida.
4. Si pregunta por *"new code"*, elige **Previous version** (o *Number of days* = 30).

### 6.2 Desactivar el análisis automático

Usamos el análisis desde GitHub Actions (para enviar la **cobertura** de Vitest). Si el análisis
automático queda activo, el paso del CI falla con un error del tipo *"You are running CI analysis while
Automatic Analysis is enabled"*.

1. En el proyecto: **Administration → Analysis Method**.
2. Desactiva **Automatic Analysis** (interruptor en *off*).
3. En la misma pantalla, elige **With GitHub Actions** para ver las instrucciones del token.

### 6.3 Crear el token y guardarlo en GitHub

1. SonarCloud te muestra un **SONAR_TOKEN** (o créalo en **My Account → Security → Generate Token**,
   tipo *Project analysis token* para este proyecto). Cópialo. **Secreto: no lo pegues en ningún chat.**
2. En GitHub, abre el repositorio → **Settings → Secrets and variables → Actions**.
3. Pulsa **New repository secret**:
   - **Name:** `SONAR_TOKEN`
   - **Secret:** pega el token.
   - Pulsa **Add secret**.
4. Lanza el CI: haz un push a `main` o, en la pestaña **Actions**, vuelve a ejecutar el último workflow
   (*Re-run all jobs*).
5. Al terminar, en SonarCloud verás el análisis con la cobertura y el **Quality Gate**. Los badges del
   `README.md` se actualizarán solos.

> Por seguridad, GitHub **no** entrega secrets a los workflows lanzados desde *forks*; en esos pull
> requests el paso de SonarCloud se omite automáticamente.

---

## 7. Lista de verificación final

- [ ] `npm run dev` funciona y puedo registrarme e iniciar sesión.
- [ ] Puedo crear una mascota y registrarle una vacuna; aparece la próxima fecha calculada.
- [ ] En Supabase la tabla `catalogo_vacunas` tiene 10 filas y el bucket `fotos-mascotas` es privado.
- [ ] `.env.local` no aparece en `git status` ni en GitHub.
- [ ] La app está publicada en Vercel con las 8 variables de entorno y su URL está en el README.
- [ ] El CI de GitHub Actions está en verde.
- [ ] SonarCloud muestra el análisis y la cobertura (Automatic Analysis desactivado, `SONAR_TOKEN` creado).
