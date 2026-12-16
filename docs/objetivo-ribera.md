# MM · Objetivo de producción tras la entrevista

La entrevista y el plan están confirmados. Implementar, verificar y entregar desde dev el recorrido 2.5D de MM en codex/ribera. La siguiente revisión del usuario será visual, sobre la URL privada del commit integrado. No se requiere repetir la entrevista.

## Guion aprobado que sustituye al caminante del guion anterior

1. Tarde en Nuevo León. Cerro de la Silla, banqueta contigua a la carretera y camión con la primera pieza. El personaje independiente de Mojibacke patina en RipStik. La única referencia para su diseño es la figura de 03-composicion.png. No publicar las fotos de los bocetos.
2. La banqueta bordea un río curvo con sabinos y raíces. La segunda obra flota entre los árboles, a escala mayor que el personaje.
3. El personaje se detiene, recoge la tabla y baja las escaleras con ella en la mano. El contacto conserva la referencia de la pieza.
4. Cambio lateral a una exposición con vegetación, prints y fanzines con igual importancia.

## Alcance y aceptación

- Escenografía cálida con planos de profundidad, cámara reversible controlada por scroll, gestos discretos y alternativa estática completa. Sin audio. Probar legibilidad del encuadre inicial, patinaje, camión, continuidad y curva del río en teléfono y escritorio.
- Navegación directa, galería independiente filtrable, fichas ampliables con regreso al origen y visor táctil de fanzine. Correo contextual cuando exista un destino aprobado. Sin carrito, pagos ni canales inventados. Herramientas internas fuera de la navegación pública.
- MM provisional. Identificar muestras y datos pendientes. Aprobar identidad, personaje definitivo, obras y derechos, fichas, ediciones, condiciones y correo antes de presentar el sitio como catálogo real.
- Resolver los 154 errores iniciales sin omitir archivos. Verificar npm test y npm run build, scroll real en ambos sentidos, teclado, foco, lector de pantalla, movimiento reducido y capturas.
- Integrar en dev y verificar SHA en origin/dev. No promover a staging ni main. Mantener el worktree y la vista privada de Tailscale Serve durante la revisión. Comprobar Render si existe un servicio dev. Entregar URL abierta y verificada, evidencia, commit y limitaciones.


## Entrega y comprobaciones

La portada de Astro usa SVG propio, CSS y TypeScript. La cámara y el patinaje se calculan desde la posición vertical, con desplazamiento lateral y cambios de escala. En pantallas muy bajas o estrechas, o con movimiento reducido, se muestran las cuatro paradas apiladas. El personaje es una interpretación provisional de la pequeña figura de la composición. Los SVG de obra son muestras. El índice HTML autónomo de la raíz es una maqueta anterior.

El catálogo y el destino de correo viven en `src/catalog.ts`. El enlace de consulta lleva la referencia al contacto y no envía datos. Las herramientas antiguas continúan en sus rutas estáticas, sin enlaces en la navegación. No son privadas ni deben contener datos personales. La revisión de accesibilidad incluye lector virtual Guidepup, axe y Playwright. Falta validación humana en dispositivos físicos.

Para reproducir las pruebas, ejecutar `npm test`, `npm run build` y `npm run preview`. En otra terminal con Playwright y axe-core disponibles para Node, usar `node scripts/verify-ribera.cjs`. Se puede indicar MM_URL, BROWSER_CHANNEL y una carpeta SHOTS. Para no modificar dependencias del sitio, se pueden instalar ambas herramientas con npm en un directorio temporal y señalar su node_modules mediante NODE_PATH. La prueba cubre 390×844, 1440×900, 360×740, 768×1024 y 812×375.

La vista privada permite configurar MM_PREVIEW_HOST con el nombre exacto del equipo en la tailnet. Mantener el servidor de Astro limitado a loopback y usar Tailscale Serve. La opción pública de Render queda sin crear. Si se aprueba en el futuro, configurar un sitio estático separado conectado a dev, con comando `npm ci && npm run build`, salida `dist` y despliegue automático desactivado durante revisión.
