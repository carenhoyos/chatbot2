# Registro de Cambios (Changelog)

## v2.0.0 — Plataforma Inteligente de Oportunidades para Ingeniería Biomédica
- **Datos**: Reemplazo de los datos de ejemplo de tienda por `data/opportunities.json` (18 convocatorias/rutas oficiales verificadas), `data/organizations.json` (39 organizaciones) y `data/profile.json`.
- **Motores**: Creación de `lib/scoring.js` y `lib/validation.js`; ampliación de `lib/buscar.js` (sinónimos biomédicos e intérprete NL) y `lib/cargar.js`.
- **API**: Nuevos endpoints en `server.js` (`/api/opportunities`, `/api/profile`, `/api/organizations`, `/api/docs`) y actualización de `api/chat.js` con respaldo local determinístico sin dependencia estricta de `GROQ_API_KEY`.
- **Documentación**: Creación de los 24 documentos requeridos en `/docs/` y actualización de `/datos/` y `preguntas.json`.
- **Interfaz**: Rediseño completo de `index.html` integrando buscador inteligente, filtros, tarjetas de compatibilidad, directorio, lector de documentación y asistente con Robotcito y Hamstercito.

## v1.1.0 — Mascotas del Chatbot
- Incorporación de ilustraciones y selector de compañero Robotcito / Hamstercito en el chat.

## v1.0.0 — Migración inicial
- Adaptación de plantilla Vercel (`api/chat.js`, `lib/buscar.js`, `lib/cargar.js`) a servidor Express en puerto 3000.
