# Decidia · Integraciones previstas

Versión inicial privada. Publicar solo dist como sitio estático HTTPS. Para Render, conectar un repositorio separado con esta carpeta, sin casos, definir dist como directorio público y verificar el dominio antes de enlazarlo. Cambiar de dominio no migra IndexedDB. Antes de migrar añadir exportación e importación de originales, audio y registros. Conservar copias externas.

## Próximas versiones

1. Separar Leaflet en un adaptador con operaciones mostrarPunto, seleccionarLugar y ajustarVista. Usar coordenadas WGS84 y procedencia GPS de foto o manual. Convertir a GeoJSON [longitud, latitud] al intercambiar. Mantener fecha de captura y registro separadas.
2. Ofrecer proveedores abiertos (OpenStreetMap actual, otros servicios de teselas compatibles y MapLibre) y privados (Google Maps JavaScript API). Configurar por entorno, validar atribución, cuotas, facturación y restricciones de clave por dominio. No mezclar contenido de proveedores sin revisar sus condiciones.
3. Integrar directamente la API de iNaturalist para buscar taxones y observaciones cercanas. Almacenar identificador externo, nombre, fuente y fecha de consulta. Separar sugerencias de identificaciones confirmadas. Para publicar, autorización individual y vista previa de ubicación, licencia y medios. Omitir EXIF sensible de copias compartidas, proteger especies vulnerables y mantener notas privadas. Evitar duplicados al reintentar.
4. Añadir sincronización autenticada, respaldo y revisión de observaciones sin GPS. Validar todo cambio de proveedor con la misma observación de prueba.

Referencias para diseño futuro: https://api.inaturalist.org/ · https://operations.osmfoundation.org/policies/tiles/ · https://developers.google.com/maps/documentation/javascript/

## Bitácora v2

La base local decidia conserva la versión 1 y las claves de items. Cada guardado de edición añade fotos, audios y una nota de texto sin reemplazar medios anteriores. Los campos de grupo, etiquetas y punto son editables. Transcripción de voz pendiente para una versión posterior, sin envío de audio a servicios externos.

Se agrupa por día local de captura (o registro si falta la fecha), por etiqueta o por proximidad a la primera observación de cada zona (100 m). Un hallazgo con varias etiquetas aparece en cada grupo correspondiente. Los filtros se combinan y afectan al mapa. Nuevo hallazgo aquí reutiliza explícitamente el punto seleccionado.

## Multimedia v3
El selector admite lotes mixtos de fotos y videos. file y photos conservan el orden de los archivos originales en IndexedDB. Solo se extrae GPS de fotos. Para video sin foto usar el mapa. La reproducción depende de los códecs del navegador.

## Organización v4

Marcar uno o más registros para moverlos a un grupo personalizado. Con dos o más, Juntar permite elegir el principal y reunir los medios, las notas y las etiquetas. El punto y la fecha que aparecen son los del principal. Las uniones son relaciones reversibles mediante mergedInto y batch en IndexedDB. Deshacer separa el último lote y conserva las adiciones posteriores en el principal. Los originales enlazados mantienen su grupo anterior. Sin transcripción automática.
