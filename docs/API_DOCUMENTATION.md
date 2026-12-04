# Documentación de la API (API Documentation)

Todos los endpoints devuelven JSON UTF-8 desde `server.js`:

## `GET /api/opportunities`
Lista oportunidades filtradas, puntuadas y ordenadas según el perfil activo.
- **Query params**: `q`, `category`, `country`, `modality`, `experience`, `paidOnly` (`true`), `fullScholarship` (`true`), `international` (`true`), `recentGrad` (`true`), `visa` (`true`), `organization`, `eligibilityStatus`, `sort` (`compatibility` | `deadline`), `nl` (`true` | `false`).
- **Respuesta**: `{ total, items, intent, appliedFilters, facets }`.

## `POST /api/opportunities`
Valida el esquema de 38 campos, comprueba que `official_url` sea `http/https`, rechaza fechas vencidas y detecta duplicados (`409` si ya existe). Guarda en `data/opportunities.json` y devuelve `201`.

## `GET /api/opportunities/:id`
Devuelve una oportunidad específica con su desglose completo de compatibilidad.

## `GET /api/profile` y `PUT /api/profile`
Consulta o actualiza `data/profile.json` (competencias, idiomas, nivel de experiencia, países prioritarios) recalculando las puntuaciones de compatibilidad en tiempo real.

## `GET /api/organizations`
Lista las organizaciones en `data/organizations.json`. Admite filtro `?sector=MedTech|Universidad|Organización Internacional|Organización Nacional`.

## `GET /api/docs` y `GET /api/docs/:slug`
Lista los 24 archivos Markdown de `/docs/` y entrega su contenido completo para consulta técnica.

## `POST /api/chat`
Recibe `{ mensaje }` (3–500 caracteres). Busca en `/docs/*.md`, `/datos/*.md` y `/data/opportunities.json`, y devuelve `{ respuesta, fuentes, modo }`.
