# Decidia · Integraciones previstas

Versión inicial privada. Publicar solo dist como sitio estático HTTPS. Para Render, conectar un repositorio separado con esta carpeta, sin casos, definir dist como directorio público y verificar el dominio antes de enlazarlo. Cambiar de dominio no migra IndexedDB. Antes de migrar añadir exportación e importación de originales, audio y registros. Conservar copias externas.

## Próximas versiones

1. Separar Leaflet en un adaptador con operaciones mostrarPunto, seleccionarLugar y ajustarVista. Usar coordenadas WGS84 y procedencia GPS de foto o manual. Convertir a GeoJSON [longitud, latitud] al intercambiar. Mantener fecha de captura y registro separadas.
2. Ofrecer proveedores abiertos (OpenStreetMap actual, otros servicios de teselas compatibles y MapLibre) y privados (Google Maps JavaScript API). Configurar por entorno, validar atribución, cuotas, facturación y restricciones de clave por dominio. No mezclar contenido de proveedores sin revisar sus condiciones.
3. Integrar directamente la API de iNaturalist para buscar taxones y observaciones cercanas. Almacenar identificador externo, nombre, fuente y fecha de consulta. Separar sugerencias de identificaciones confirmadas. Para publicar, autorización individual y vista previa de ubicación, licencia y medios. Omitir EXIF sensible de copias compartidas, proteger especies vulnerables y mantener notas privadas. Evitar duplicados al reintentar.
4. Añadir sincronización autenticada, respaldo y revisión de observaciones sin GPS. Validar todo cambio de proveedor con la misma observación de prueba.

Referencias para diseño futuro: https://api.inaturalist.org/ · https://operations.osmfoundation.org/policies/tiles/ · https://developers.google.com/maps/documentation/javascript/
