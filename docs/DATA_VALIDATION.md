# Validación de Datos (Data Validation)

Las reglas de validación implementadas en `lib/validation.js` protegen la calidad e integridad de la base de oportunidades:

1. **Esquema completo**: `normalizeOpportunityRecord()` garantiza los 38 campos obligatorios del diccionario de datos.
2. **Seguridad de URLs (`isSafeHttpUrl`)**: Solo acepta URLs con protocolo `http:` o `https:`, bloqueando esquemas inseguros (`javascript:`, `data:`) tanto en backend como en frontend.
3. **Campos obligatorios al registrar (`validateOpportunity`)**: Exige `title` (mínimo 4 caracteres), `organization`, `opportunity_type` perteneciente a las 5 categorías válidas y `official_url` válido.
4. **Control de fechas vencidas (`isExpiredDeadline`)**: Si `application_deadline` es anterior a la fecha actual, rechaza el alta como vacante activa y en evaluación degrada la clasificación a `No elegible`.
5. **Prohibición de datos inventados**: Los campos numéricos de salario o fechas no confirmadas deben enviarse como `null`.
