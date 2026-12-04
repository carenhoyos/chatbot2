# Motor de Recomendación (Recommendation Engine)

El motor de recomendación ordena las oportunidades combinando la afinidad técnica del perfil (`lib/scoring.js`) con la intención detectada en la consulta (`lib/buscar.js`).

## Flujo de recomendación

1. Carga el perfil activo desde `data/profile.json` (actualizable desde la UI).
2. Evalúa todas las oportunidades válidas y no vencidas mediante `evaluateCompatibility(opp, profile)`.
3. Clasifica la viabilidad real de postulación en cuatro niveles:
   - `Compatible`
   - `Compatible con requisitos pendientes`
   - `Compatibilidad baja`
   - `No elegible`
4. Genera una recomendación de prioridad (`Prioridad alta`, `Prioridad media`, `Explorar con beca externa`, `Baja prioridad / revisar restricciones`).

## Principio clave de diseño

Una oportunidad con 90% de afinidad temática en biotecnología pero restringida a ciudadanos estadounidenses o sin beca no se presenta como "Compatible" sin advertencia; el motor expone explícitamente los puntos por verificar o las brechas económicas/migratorias.
