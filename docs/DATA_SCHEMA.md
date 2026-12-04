# Esquema Técnico de Datos (Data Schema)

La estructura técnica vive en `data/opportunities.json` y se normaliza en tiempo de carga mediante `normalizeOpportunityRecord()` en `lib/validation.js`.

## Reglas estructurales

1. **Garantía de los 38 campos**: Todo objeto cargado pasa por `REQUIRED_SCHEMA_FIELDS`, asegurando que las propiedades faltantes se completen con `null` (escalares) o `[]` (arreglos).
2. **No invención de datos**: Cuando una convocatoria tiene fechas rotativas o salarios dependientes del país/cohorte, `salary`, `application_deadline`, `publication_date` y `start_date` permanecen estrictamente como `null`.
3. **Separación de evaluación en tiempo real**: `loadOpportunities()` en `lib/cargar.js` calcula dinámicamente el objeto `compatibility` a partir de `data/profile.json` sin alterar los datos fuente verificados.
4. **Esquemas auxiliares**:
   - `data/profile.json`: perfil académico, idiomas, competencias y países prioritarios.
   - `data/organizations.json`: directorio normalizado (`id`, `name`, `sector`, `country`, `focus`, `official_url`, `early_career_friendly`).
