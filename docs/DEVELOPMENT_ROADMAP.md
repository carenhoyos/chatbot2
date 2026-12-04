# Hoja de Ruta de Desarrollo (Development Roadmap)

## Fase 1 (Completada) — Evolución estructural y motor inteligente
- Normalización de datos a esquema de 38 campos en `data/opportunities.json`.
- Motor de compatibilidad (`lib/scoring.js`) y buscador bilingüe con intérprete de lenguaje natural (`lib/buscar.js`).
- Base inicial de 39 organizaciones objetivo (`data/organizations.json`).
- Documentación modular completa de 24 archivos en `/docs/`.
- Interfaz web con filtros, análisis de compatibilidad, directorio, visor Markdown y asistente Robotcito/Hamstercito.

## Fase 2 (Siguiente evolución) — Conectores oficiales automatizados
- Sincronización programada con la API pública de EURAXESS y portales RSS/JSON oficiales de universidades.
- Verificador automático de códigos HTTP para detectar enlaces cerrados o convocatorias expiradas.

## Fase 3 — Seguimiento de postulaciones y brechas formativas
- Tablero personal de postulaciones (pendiente, aplicada, entrevista) y recordatorios de fechas límite.
- Generador de plan de estudio (ej. preparación IELTS/TOEFL, alemán B1 o certificación ISO 13485) basado en `missing_requirements`.
