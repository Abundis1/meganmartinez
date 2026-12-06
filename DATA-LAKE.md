# Data lake de muestra

Conjunto sintético que imita un flujo data lake para el portafolio Astro.

- `src/data-lake/bronze/ingest-manifest.json`: assets ingresados, hash SHA-256 y origen sintético.
- `src/data-lake/silver/projects.json`: tres proyectos normalizados con 20 ilustraciones SVG cada uno, etiquetas, fechas y derechos de muestra.
- `src/data-lake/gold/tag-index.json`: índice agregado de etiquetas a IDs de imágenes.
- `public/images/data-lake/<project-id>/`: 60 ilustraciones SVG generadas localmente.

Regenera con `python scripts/generate-demo-lake.py` desde la raíz. No requiere dependencias externas.

Todos los proyectos, títulos, fechas, etiquetas y metadatos son demostrativos. No representan a personas reales ni demuestran autoría, derechos o procedencia de fotografías.

