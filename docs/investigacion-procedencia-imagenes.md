# Revisión de opciones para búsqueda por imagen

Revisado el 5 de diciembre de 2026. Esta nota evalúa una integración posterior; la página de procedencia no sube archivos ni llama proveedores externos.

## Prototipo local

La página `/procedencia` calcula SHA-256 del archivo exacto y dHash sobre una miniatura de 9 × 8 píxeles. SHA-256 sirve para reconocer duplicados byte por byte. dHash ayuda a encontrar algunas imágenes visualmente parecidas, pero cambia o puede colisionar con transformaciones; ninguno demuestra autoría ni rastrea la web. Para JPEG se leen campos EXIF comunes y solo se informa si existe un bloque GPS, sin revelar coordenadas.

## Proveedor a evaluar: TinEye MatchEngine

TinEye documenta MatchEngine como una API REST y permite buscar imágenes duplicadas o modificadas dentro de una colección administrada por el cliente. Su documentación indica soporte para recortes, cambios de tamaño y algunas ediciones. Para crear esa colección, las imágenes se envían al servicio y se guardan en sus servidores. Por tanto, serviría para buscar copias de un catálogo de referencia propio, pero implica transferencia y almacenamiento externo de los originales. Hace falta revisar contrato, retención, costo, límites, residencia y borrado antes de elegirlo.

Fuentes del proveedor:

- [TinEye MatchEngine](https://services.tineye.com/MatchEngine)
- [Descripción de MatchEngine](https://help.tineye.com/article/207-about-matchengine)
- [Documentación para desarrolladores](https://matchengine.tineye.com/sandbox/)

## Bing y búsqueda web abierta

Microsoft retiró Bing Search APIs, incluida Visual Search, el 11 de agosto de 2025. La alternativa que Microsoft menciona es Grounding with Bing Search para agentes, que no equivale a una API independiente de búsqueda inversa por imagen. No conviene diseñar el producto sobre los ejemplos antiguos de Bing Visual Search.

- [Aviso oficial de retiro de Bing Search APIs](https://learn.microsoft.com/en-us/lifecycle/announcements/bing-search-api-retirement)

## Recomendación

Mantener el registro local en el navegador como opción privada por defecto. Si la propietaria necesita seguimiento sobre su propio catálogo, evaluar TinEye MatchEngine en un backend con consentimiento explícito y una opción para excluir originales sensibles. Para búsqueda contra toda la web, mantener la integración como exploración separada: no se encontró una API pública oficial que garantice cobertura o detección completa. Una coincidencia debe tratarse como pista para revisión humana, no como veredicto de plagio.
