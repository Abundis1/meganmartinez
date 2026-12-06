# Guía del proyecto

## Estado inicial del repositorio

Este proyecto comenzó sin código y sin metadatos de Git. En la primera revisión no existían ramas, remotos ni worktrees. No inicialices ni simules una historia de ramas anterior.

## Stack y estructura

- Astro con TypeScript para generar páginas estáticas ligeras, rápidas y fáciles de mantener.
- CSS propio, sin framework de interfaz, para mantener control visual y reducir JavaScript enviado al navegador.
- `src/pages/` contiene páginas; `src/styles/` estilos globales; `public/` activos públicos propios; `dist/` se genera durante el build.
- La galería usa imágenes SVG ilustrativas de autoría del proyecto como marcadores; reemplazarlas por fotografías con licencia confirmada antes de presentar el portafolio como trabajo real.
- Todo nombre, biografía y servicio de la maqueta debe identificarse como ejemplo hasta recibir contenido aprobado.

## Comandos

Requiere Node.js LTS y npm.

```bat
npm install
npm run dev
npm run build
npm run preview
npm test
```

`npm run dev` inicia Astro en `http://localhost:4321`. `npm run build` escribe el sitio estático en `dist/`. `npm run preview` sirve ese build localmente. `npm test` ejecuta las comprobaciones de TypeScript y Astro.

Para ver la maqueta inmediatamente sin instalar dependencias, abrir `index.html` en un navegador. Este archivo autónomo incluye la hoja de estilos y usa las ilustraciones SVG de `public/images/`.

## Despliegue

El proyecto está listo para un host estático con Node. En Render Static Site, usar el repositorio Git conectado, comando de build `npm ci && npm run build` y directorio publicado `dist`. También se puede desplegar `dist/` en Cloudflare Pages u otro CDN estático. No guardar claves en el repositorio.

Para publicar una URL, primero inicializar Git en la copia de trabajo, crear el remoto en el proveedor Git elegido, subir el código y conectar ese repositorio a Render. La integración Render disponible requiere un repositorio Git clonable; no puede publicar directamente archivos locales. La cuenta GitHub `Abundis1` fue detectada pero `gh auth status` reportó un token inválido; vuelve a autenticar con `gh auth login -h github.com` antes de crear el remoto.

## Flujo de Git

Las ramas persistentes son `main`, `dev` y `staging`. El flujo acordado para cada cambio es crear una rama de trabajo desde `dev`, integrar esa rama en `dev` y después promover `dev` a `staging`. No promover directamente de `main` a `staging`. Crear un worktree por rama cuando haya trabajo paralelo para aislar cambios.

Al iniciar cada chat dedicado a agregar funcionalidades, revisar y reportar la rama actual, cambios del árbol de trabajo, ramas locales y remotas y todos los worktrees. Identificar qué ramas de funcionalidad ya se integraron en `dev` y qué ramas o worktrees parecen seguros para cerrar porque su funcionalidad ya está en el código integrado en `dev`. Nunca borrar ramas ni worktrees durante esta revisión; reportar candidatos y esperar una solicitud explícita. Si no es un repositorio Git o faltan ramas esperadas, reportarlo con claridad y no asumir su estado.

Las animaciones ligadas al scroll se deben verificar con Playwright realizando desplazamientos reales tanto hacia abajo como hacia arriba. Medir posiciones de elementos o valores `transform` antes y después de desplazarse para confirmar que el movimiento responde al scroll en ambos sentidos.

Después de integrar cambios en `staging`, comprobar la URL local exacta solicitada. Si el servidor muestra una versión anterior, detener y reiniciar el servidor desde el worktree de `staging` antes de verificar de nuevo; confirmar qué proceso y copia sirven esa URL.

## Contenido y seguridad

No inventar datos personales. Marcar con claridad todo el contenido de demostración. Confirmar derechos de uso antes de incorporar fotografías. Mantener secretos, cachés y artefactos generados fuera del control de versiones.
