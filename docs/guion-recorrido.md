# Guion del recorrido de MM

Estado: **guion de trabajo reconstruido a partir de la maqueta en `src/pages/index.astro` y la dirección del proyecto**. No se dispone aquí de las fotografías ni del texto original de referencia. Este documento describe con precisión lo que existe y propone una intención de puesta en escena; las decisiones artísticas y los datos de obra siguen pendientes de aprobación.

## Propósito

La landing debe presentar la obra de MM como un recorrido memorable y, al mismo tiempo, permitir que una persona encuentre piezas, consulte sus fichas y sepa cómo preguntar por disponibilidad o adquisición. Debe servir a curadores, coleccionistas y público interesado. Los fanzines, prints y portafolio forman parte del objetivo del sitio; la maqueta actual solo representa prints en la última escena. No presentar esa maqueta como catálogo real ni afirmar que hay venta en línea.

## Gramática visual y de interacción

- La visita se siente como un trayecto continuo por un paisaje de inspiración regiomontana. Un personaje peatón y un camión llevan la acción; la obra aparece integrada en el entorno, sin perder legibilidad ni capacidad de abrir su ficha.
- El desplazamiento vertical mueve un escenario horizontal de cuatro escenas. Cada transición debe hacer comprensible de dónde viene el visitante y hacia dónde va. La narrativa también debe poder recorrerse con los controles de escena, enlaces y teclado.
- La paleta de partida es provisional: papel `#F6F1E8`, arena `#E7D9C7`, café `#5A3E2B`, verde `#3F5B48`, terracota `#B96546` y carbón `#292722`. La atmósfera cálida y editorial importa más que obedecer literalmente cada color.
- La animación acompaña la lectura: el visitante debe poder detenerse a ver una pieza y activar una ficha sin que el scroll lo arrastre. Respetar movimiento reducido y ofrecer una experiencia completa sin depender del efecto animado.

## Escena 1 · La avenida

**Lugar y primer impacto.** Un cielo cálido, sol, montañas, avenida y banqueta sitúan la historia. El título «Una obra en movimiento.» introduce MM y su portafolio en desarrollo. La etiqueta «maqueta» deja claro que el contenido todavía es ilustrativo.

**Acción.** Una persona camina mientras un camión de carga atraviesa la avenida. En el lateral del camión aparece una obra de muestra: funciona como cartel móvil y como primera puerta al portafolio. El movimiento del vehículo y del peatón responde al avance del visitante. La composición debe permitir reconocer ambas figuras y leer la invitación a continuar.

**Encuentro con la obra.** El espacio de imagen en el camión se puede activar para abrir una ficha. La ficha actual usa un SVG de muestra; una fotografía definitiva requiere selección y derechos confirmados. La acción «Seguir el recorrido» conduce al río.

**Intención emocional.** Apertura con curiosidad y escala: la obra sale al encuentro de alguien que va caminando por la ciudad.

## Escena 2 · A la orilla del río

**Transición.** El paisaje urbano cede lugar a la ribera. La dirección del peatón cambia y el trayecto se siente como una nueva perspectiva del mismo viaje, no como una página aislada.

**Lugar.** Agua, orilla, sabinos, troncos y raíces construyen una pausa natural asociada a Nuevo León. Hay espacio visual para observar una segunda pieza. El texto actual dice «Una pausa junto al río».

**Encuentro con la obra.** Una imagen grande y un botón abren la ficha de muestra. La escena debe dar tiempo a mirar la pieza, entender que hay más información y volver al recorrido sin perder la posición.

**Intención emocional.** Bajar el ritmo: pasar del anuncio fugaz en la avenida a una observación más cercana.

## Escena 3 · Bajar hacia el encuentro

**Transición y acción.** El personaje desciende por una escalinata en un paisaje de ladera. El descenso conduce a una tarjeta de contacto: el interés visual se transforma en una posible conversación sobre la obra.

**Información.** La tarjeta invita a preguntar por disponibilidad y formas de adquisición. El canal de contacto de MM está pendiente de aprobación. No inventar correo, redes, precios, métodos de pago ni disponibilidad; no simular un proceso de compra activo. El enlace de continuación lleva a las ediciones impresas.

**Intención emocional.** Un encuentro cercano y confiable, con una acción clara, sin romper la atmósfera del trayecto.

## Escena 4 · Ediciones impresas

**Transición.** Un cambio de escenario señala la última parada. El foco pasa de la pieza singular a los objetos que podrían acompañar al visitante fuera del sitio.

**Contenido actual.** La maqueta presenta un marcador visual de prints, texto «Obra para llevar.» y una ficha informativa de ejemplo. Formatos, precios y disponibilidad están pendientes. El objetivo del proyecto también incluye fanzines; todavía no hay una escena o catálogo real para ellos. El futuro diseño puede darles un lugar explícito cuando haya contenido aprobado.

**Cierre.** «Fin del recorrido» y «Volver al inicio» dan una salida clara. La experiencia debe cerrar la historia y ofrecer caminos prácticos hacia obra, ediciones y contacto cuando existan datos reales.

## Reglas del guion para la siguiente iteración

1. Conservar la secuencia causal **camión y caminata → río y observación → descenso y contacto → ediciones impresas** mientras se exploran nuevas composiciones, ritmo y tecnología. Si se propone cambiar el orden, explicar por qué mejora la historia.
2. Distinguir **hechos aprobados**, **contenido de demostración** y **propuestas de diseño**. MM, las obras, la biografía y las condiciones comerciales requieren confirmación. Nunca convertir marcadores SVG en supuestas fotografías de obra real.
3. Hacer visibles portafolio, fanzines y vía de consulta/adquisición. La narrativa no debe ocultar la información que una persona necesita para actuar.
4. Mantener navegación por teclado, foco visible, semántica, enlaces descriptivos, tamaños táctiles cómodos y movimiento reducido. El recorrido debe entenderse aunque las animaciones no se ejecuten.
5. Validar el resultado en móvil y escritorio; comprobar el recorrido real con scroll hacia abajo y hacia arriba, apertura/cierre de fichas y navegación por controles de escena.

## Fuente y asuntos pendientes

- Implementación de referencia: `src/pages/index.astro` y `src/styles/global.css` en `dev` al redactar este guion.
- Los SVG de `public/images/muestra-*.svg` son marcadores de autoría del proyecto, no obras verificadas.
- Faltan el texto original del usuario y sus fotografías de referencia; el usuario autorizó avanzar con lo disponible en el repositorio. Revisar este guion cuando los comparta.
- Falta confirmar selección de obra, fotografías y licencias, fichas, fanzines disponibles, canales de contacto y condiciones comerciales.
