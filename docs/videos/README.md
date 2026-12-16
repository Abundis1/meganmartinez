# Historial del recorrido

Cada vídeo muestra la misma secuencia de ida y vuelta, con una pausa en cada parada de la ida. Son capturas del sitio en Edge con scroll programado, codificadas en H.264 a 30 fps sin audio. El tiempo de reproducción está normalizado para comparar versiones. No mide los fps del dispositivo.

| Commit de la página | Vista | Grabación |
| --- | --- | --- |
| bebb222 | 1280 × 720 | [01 · Recorrido anterior al rediseño](01-avenida-bebb222.mp4) |
| 7944b93 | 1280 × 720 | [02 · Primer recorrido de Ribera](02-ribera-7944b93.mp4) |
| 3e0d51e | 1280 × 720 | [03 · Patinaje y paisaje continuo](03-patinaje.mp4) |
| 3e0d51e | 411 × 549 a escala 2 | [04 · Patinaje en vista compacta](04-patinaje-compacto.mp4) |

La segunda versión aún mostraba escenas estáticas con altura de hasta 640 px. La nueva conserva el movimiento en la ventana de 411 × 549, permite activar o desactivar el efecto y respeta la preferencia de movimiento reducido al cargar.

## Registrar otra versión

Generar dist con npm ci y npm run build en el worktree a registrar. Usar Node con Playwright disponible y FFmpeg con libx264 en PATH. De forma opcional, establecer BROWSER_CHANNEL en msedge. Desde el repositorio que contiene el script, elegir un nombre nuevo para el archivo.

```sh
node scripts/capture-journey.cjs . docs/videos/05-nueva-version.mp4
```

El primer argumento es la carpeta del worktree. El último argumento opcional admite compact para la vista de 411 × 549 o legacy para el recorrido de bebb222. Los vídeos históricos se conservan en docs, fuera del sitio estático. Las obras y las fichas son ejemplos.

## Vista pública del paseo

Las dos películas de 25 segundos siguen el avance hasta las ediciones. El personaje sigue una sola banqueta desde la avenida. Toma la curva por la derecha, vuelve hacia la izquierda junto al río y recoge la tabla para bajar diez escalones hacia el contacto. La cámara sigue el trazo en vertical y se desplaza lateralmente hasta las ediciones. El historial previo se conserva en esta carpeta. Solo se incluyen en el sitio [la película horizontal](../../public/video/paseo.mp4) y [la vertical](../../public/video/paseo-vertical.mp4). Ambas se cargan a petición.

Para volver a grabar, generar dist y ejecutar los dos comandos siguientes desde la raíz con las dependencias de captura disponibles. Conservar las grabaciones anteriores en Git antes de actualizar los MP4.

```sh
node scripts/capture-journey.cjs . public/video/paseo.mp4 film
node scripts/capture-journey.cjs . public/video/paseo-vertical.mp4 vertical
```

Para la revisión pública de dev, ejecutar `npm ci && npm run build && node scripts/client-preview.mjs` y servir solo `dist/client`. Esta selección excluye los índices de herramientas, el catálogo interno y los videos históricos.
