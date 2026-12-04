# Arquitectura Técnica (Technical Architecture)

La aplicación evoluciona la plantilla Node.js + Express original sin romper compatibilidad con `npm run evaluar`:

- **Capa HTTP (`server.js`)**: Servidor Express en `0.0.0.0:3000` que sirve `index.html`, los activos estáticos en `/src/assets`, y las rutas REST `/api/*`.
- **Capa de datos (`/data/` y `/datos/`)**:
  - `data/opportunities.json`: Oportunidades normalizadas (38 campos).
  - `data/organizations.json`: Base de 39 organizaciones MedTech, universidades y organismos.
  - `data/profile.json`: Perfil profesional editable.
  - `datos/*.md` y `docs/*.md`: Base de conocimiento indexada.
- **Motores de dominio (`/lib/`)**:
  - `lib/buscar.js`: BM25 + expansión de sinónimos biomédicos + `parseNaturalQuery()` + `searchOpportunities()`.
  - `lib/scoring.js`: Evaluación ponderada de compatibilidad (`evaluateCompatibility`).
  - `lib/validation.js`: Validación de esquema, seguridad de URLs, control de vencimiento y deduplicación.
  - `lib/cargar.js`: Carga unificada con caché e invalidación automática al guardar cambios.
- **Asistente (`api/chat.js`)**: Consulta el índice unificado de `/docs` + `/data`. Si `GROQ_API_KEY` está configurada usa Groq; en ausencia de clave externa, genera respuestas fundamentadas de forma determinística con las fuentes recuperadas.
