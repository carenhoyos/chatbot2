# Diccionario de Datos (Data Dictionary)

Cada registro en `data/opportunities.json` implementa los 38 campos estandarizados validados por `lib/validation.js`:

| Campo | Tipo | Descripción |
|---|---|---|
| `opportunity_id` | string | Identificador único estable (`opp-...`) |
| `title` | string | Nombre oficial de la oportunidad o ruta de carrera |
| `organization` | string | Empresa, universidad u organismo convocante |
| `opportunity_type` | enum string | Una de las 5 categorías oficiales |
| `professional_area` | string | Área biomédica, clínica, regulatoria o de datos |
| `description` | string | Resumen verificable de alcance y enfoque |
| `responsibilities` | string[] | Lista de actividades o responsabilidades |
| `requirements` | string[] | Requisitos académicos, técnicos y documentales |
| `required_degree` | string | Nivel académico mínimo exigido |
| `experience_level` | string | Nivel (`Recién graduado`, `Entry Level / Junior`, etc.) |
| `minimum_experience` | string | Rango de experiencia mínima requerida |
| `accepted_profiles` | string[] | Perfiles y cargos equivalentes aceptados |
| `country` | string | País o región principal |
| `city` | string | Ciudad o múltiples sedes |
| `modality` | string | `Presencial`, `Híbrida` o `Remota` |
| `salary` | number \| null | Salario numérico confirmado (`null` si no publicado) |
| `salary_currency` | string \| null | Moneda (`COP`, `USD`, `EUR`, `CHF`, `CAD`, `GBP`, `SGD`) |
| `compensation_type` | string | Tipo de compensación, beca o salario |
| `scholarship_coverage` | string \| null | Detalle de cobertura de beca o estipendio |
| `tuition_coverage` | boolean | Indica si cubre matrícula académica |
| `monthly_stipend` | string \| null | Información de manutención mensual verificada |
| `relocation_support` | boolean \| null | Apoyo de traslado (`null` si varía por vacante) |
| `visa_sponsorship` | boolean \| null | Patrocinio de visa (`null` si depende de la sede) |
| `language_requirements` | string | Requisitos de idioma confirmados |
| `application_deadline` | string \| null | Fecha límite ISO (`YYYY-MM-DD`) o `null` si es ciclo variable |
| `publication_date` | string \| null | Fecha de publicación ISO o `null` |
| `start_date` | string \| null | Fecha de inicio o `null` |
| `duration` | string \| null | Duración estimada del programa o contrato |
| `official_url` | string | URL oficial verificada (`https://...`) |
| `application_url` | string | URL directa de postulación oficial |
| `source` | string | Fuente primaria de verificación |
| `eligibility_for_colombians` | string | Regla explícita de elegibilidad para Colombia |
| `international_candidates_allowed` | boolean \| null | Acepta candidatos extranjeros |
| `status` | string | Estado actual del ciclo o portal |
| `last_verified` | string | Fecha de última verificación (`YYYY-MM-DD`) |
| `compatibility_score` | number | Porcentaje calculado en vivo (`0` a `100`) |
| `missing_requirements` | string[] | Requisitos no cubiertos detectados por `scoring.js` |
| `verification_notes` | string | Advertencias críticas para validar antes de postular |
