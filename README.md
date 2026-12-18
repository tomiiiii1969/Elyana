# El rincón de Elyana

Un regalo: un sitio con forma de menú de DVD, con una carta de audio por día del 20 de diciembre al 4 de enero, un crucigrama, poemas y fotos.

- `public/index.html`: el sitio. Empieza con el logo de DVD rebotando, pide la palabra (SLOWPOKE, la 1 horizontal del crucigrama) y abre el menú.
- `public/admin/`: el panel para subir audios, poemas, fotos y el regalo del 23. Lleva contraseña.
- `api/`: funciones de Vercel. Revisan las contraseñas, guardan el contenido y abren cada capítulo en su fecha, del lado del servidor.
- `impresion/`: el crucigrama para imprimir. La solución está aquí y no en el sitio, para que no se pueda abrir con un enlace.

No hace falta una base de datos. El contenido es un archivo JSON y los audios e imágenes son archivos, todo guardado en Vercel Blob.

## Ponerlo en línea (una sola vez)

1. En vercel.com: **Add New → Project**, importa el repo `tomiiiii1969/elyana`. Framework: **Other**. No cambies nada más y dale **Deploy**.
2. En el proyecto: **Storage → Create → Blob**, y conéctalo al proyecto. Eso agrega sola la variable `BLOB_READ_WRITE_TOKEN`.
3. En **Settings → Environment Variables** agrega:
   - `ADMIN_PASSWORD`: tu contraseña del panel. Que sea larga.
   - `SESSION_SECRET`: cualquier texto largo y al azar (por ejemplo, 40 letras y números). Firma las sesiones. Si lo cambias, todos tienen que volver a entrar y el contenido guardado deja de encontrarse, así que ponlo una vez y no lo toques.
   - Opcionales: `SITE_WORD` (por defecto `slowpoke`) y `UNLOCK_TZ` (por defecto `America/Mexico_City`, la zona horaria en la que se abre cada capítulo a medianoche).
4. **Deployments → Redeploy** para que tome las variables.

## Cada día

1. Entra a `tu-sitio.vercel.app/admin` con tu contraseña.
2. En el capítulo del día, **Subir audio**. Se guarda solo al terminar.
3. El botón **Ver el sitio con todo abierto** te deja revisar capítulos que ella todavía no puede ver.

Ella entra en `tu-sitio.vercel.app`. Cada capítulo se abre a medianoche de su fecha. Si el audio todavía no está subido, el capítulo dice "pronto".

Una tarea programada también puede subir audios: las rutas del panel aceptan `Authorization: Bearer <ADMIN_PASSWORD>`.

## Probarlo en tu computadora

```bash
npm install
```

```bash
npm run dev
```

Abre http://localhost:3000 (el panel está en /admin, contraseña `admin`). En local el contenido se guarda en la carpeta `.data/`.

Si abres `public/index.html` directo, sin servidor, entra en modo de vista previa: todo abierto, con contenido de ejemplo.

## Cambiar cosas del sitio

- Mensajes de los días especiales (23, 25 y 31, capítulos 4, 6 y 12): `SPECIAL` en `public/index.html`.
- Colores y dibujos de cada capítulo: `CHAP_COLORS` y `CHAP_DOODLES`.
- Pistas del crucigrama: `CLUE_TEXT` (por ejemplo `CLUE_TEXT["h1"] = "…"`), y en `scripts/crucigrama/build.py` para el PDF.
