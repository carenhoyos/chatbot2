# Detección de Duplicados (Duplicate Detection)

Implementada en `lib/validation.js` mediante `findDuplicate()` y `deduplicateOpportunities()`:

## Criterios de coincidencia

Dos oportunidades se consideran duplicadas si cumplen cualquiera de estas condiciones:

1. **Identificador idéntico**: Mismo `opportunity_id`.
2. **URL canónica idéntica (`normalizeUrlKey`)**: Se normaliza eliminando el prefijo `www.`, minúsculas y barras finales (`/`), comparando `hostname + pathname`.
3. **Clave compuesta normalizada**: Igualdad en `title + organization + country` tras eliminar tildes, signos de puntuación y diferencias de mayúsculas (`normalizeTextKey`).

## Comportamiento

- Al cargar `data/opportunities.json` en `lib/cargar.js`, `deduplicateOpportunities()` filtra duplicados preservando el primer registro válido.
- Al crear una oportunidad mediante `POST /api/opportunities`, si existe duplicado la API responde HTTP `409 Conflict` informando el ID existente.
