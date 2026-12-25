# Mi mejor regalo eres tú

Experiencia estática en español, pensada primero para móvil. Se usa Astro para generar HTML estático y TypeScript/DOM nativo para las interacciones. No añade React, Tailwind ni GSAP: no hacen falta para este sitio y se evita enviar dependencias de animación al teléfono.

## Ejecutar

```bash
npm install
npm run dev
```

El proyecto se abre en la dirección local que muestra Astro. Para comprobar tipos y generar la carpeta de producción:

```bash
npm run check
npm test
npm run build
npm run preview
```

El sitio generado queda en `dist/`. La entrada de Astro es `src/pages/index.astro`; el `index.html` que ya existía en la raíz se conserva como versión estática anterior y no es la entrada del build de Astro. Para ver esta experiencia, utiliza `npm run dev` o `npm run preview`, no abras ese HTML con doble clic.

## Personalizar

Edita `src/config/love-story.ts`; el contenido y las preferencias visuales están centralizados ahí:

- Cambia `partnerName`, `senderName` e `initials`. No se añadieron nombres ni fechas que no se proporcionaron.
- Cuando tengas la fecha real, completa `relationshipStart` en formato `AAAA-MM-DD`. Si queda en `null`, el contador no inventa una duración.
- Edita `memories` con títulos, descripciones y fechas comprobadas. Las fechas vacías se muestran como recuerdos sin fecha.
- Cada recuerdo y adorno del árbol admite un audio local; los adornos también pueden mostrar una imagen. Añade los archivos en `public/audio/` o `public/images/` e indica `audioSrc` o `image` en la configuración.
- Cambia los mensajes de `reasons`, los sueños, los vales, las citas, las reflexiones y la carta.
- Reemplaza o añade fotos bajo `public/images/` y actualiza las rutas y textos alternativos en `photos` y `memories`. Añade videos a `public/videos/` y completa `videos`.
- Para música propia, guarda un archivo autorizado bajo `public/audio/` y establece su ruta en `music.source`. Si no hay archivo, se usa una melodía original sintetizada. La grabación de voz es opcional mediante `voiceAudio`.
- Los sonidos cortos de los adornos están desactivados inicialmente; puedes activarlos con `music.soundEffects`.
- Puedes configurar una foto secreta con `secretPhoto`; sin ella, completar los corazones muestra una dedicatoria, no una foto inventada.
- `timezone: "local"` significa que el contador y las sorpresas usan la hora local del dispositivo que abre la página. `capsule.opensAt` define la fecha y hora local de apertura en formato ISO, por ejemplo `2027-12-25T00:00:00`.

Los textos iniciales de razones, sueños, vales y carta son borradores editables, no fechas ni acontecimientos biográficos.

## Privacidad y límites

No hay analítica ni rastreadores. La página incluye `noindex` y `robots.txt`, pero son solicitudes a los buscadores, no control de acceso. Al publicar `dist/`, las fotos, la carta y los recursos dentro del sitio son públicos para quien pueda acceder al enlace. La cápsula tiene un cierre **simbólico**: sin un servidor, su texto también está presente en el código que recibe el navegador. No se implementó autenticación, sincronización ni almacenamiento privado.

El progreso, los adornos descubiertos, las estrellas, los vales canjeados y el volumen se guardan solo en `localStorage` de ese dispositivo/navegador. Borrar esos datos los reinicia; no se sincronizan entre teléfonos.

Para publicar en Cloudflare Pages, configura el comando de build `npm run build` y el directorio de salida `dist`. No se ha realizado ningún despliegue. No publiques fotos o cartas privadas sin elegir antes un mecanismo real de acceso, como Cloudflare Access y almacenamiento privado; `noindex` y `robots.txt` no las protegen.
