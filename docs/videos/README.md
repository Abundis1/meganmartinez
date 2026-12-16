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

El primer argumento es la carpeta del worktree. El último argumento opcional admite compact para la vista de 411 × 549 o legacy para el recorrido de bebb222. Los vídeos se conservan solo en docs, fuera del sitio estático. Las obras y las fichas son ejemplos.
