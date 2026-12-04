# Funcionamiento del Buscador (Search Engine)

El motor implementado en `lib/buscar.js` combina tres capas:

## 1. Normalización y expansión de sinónimos bilingües

`normalizar()` elimina tildes y signos, y `expandirSinonimos()` conecta términos en español e inglés del ecosistema biomédico (por ejemplo: `biomedica` ↔ `biomedical` / `bioengineering`, `pasantias` ↔ `internship`, `becas` ↔ `scholarship`, `ia` ↔ `machine learning`, `senales` ↔ `eeg` / `neurotecnologia`, `electromedicina` ↔ `medical devices`).

## 2. Intérprete de lenguaje natural (`parseNaturalQuery`)

Analiza consultas libres como:
- *"Encuentra pasantías internacionales para ingenieros biomédicos recién graduados"*
- *"Busca empleos entry level en Siemens Healthineers"*
- *"Encuentra becas de maestría en biociencias en Europa"*
- *"Muéstrame oportunidades con patrocinio de visa"*
- *"¿Cuáles son las mejores oportunidades para mi perfil?"*

Detecta automáticamente categoría, país o región (incluyendo agrupación `Europa`), modalidad, patrocinio de visa, becas completas, remuneración, organización y criterio de ordenamiento (`compatibility` o `deadline`), devolviendo `intent.explanation` para explicar al usuario qué filtros se aplicaron.

## 3. Ranking BM25 y coincidencia combinada

Para el asistente conversacional (`api/chat.js`), `buscar()` ejecuta BM25 sobre fragmentos de `/docs/*.md`, `/datos/*.md` y el índice de oportunidades de `/data/opportunities.json`. Para el buscador principal (`GET /api/opportunities`), `searchOpportunities()` aplica primero los filtros estrictos y luego ordena por relevancia textual y `compatibility_score`.
