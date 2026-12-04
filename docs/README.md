# BioBridge — Buscador Inteligente de Oportunidades para Ingeniería Biomédica

Plataforma web de búsqueda, clasificación, análisis de compatibilidad y asistencia conversacional diseñada para conectar el perfil de una **Ingeniera Biomédica recién graduada (ITM, Colombia)** con becas internacionales, pasantías, empleos junior, programas para recién graduados y oportunidades de investigación verificables.

## Contenido principal del repositorio

- `server.js`: Servidor Express en el puerto 3000 que expone la interfaz web y la API REST (`/api/opportunities`, `/api/profile`, `/api/organizations`, `/api/docs`, `/api/chat`).
- `data/`: Datos estructurados normalizados (`opportunities.json`, `organizations.json`, `profile.json`).
- `lib/`: Motores modulares de búsqueda (`buscar.js`), puntuación de compatibilidad (`scoring.js`), validación y deduplicación (`validation.js`) e indexación (`cargar.js`).
- `api/chat.js`: Asistente conversacional fundamentado en `/docs` y `/data`, compatible con `GROQ_API_KEY` opcional y respaldo determinístico local.
- `docs/`: Arquitectura documental modular en Markdown (24 archivos).
- `datos/`: Resúmenes ejecutivos Markdown indexados para evaluación (`npm run evaluar`).
- `index.html`: Interfaz web interactiva con buscador natural, filtros combinados, tarjetas de compatibilidad, directorio de organizaciones, visor de documentación y asistente con compañero **Robotcito / Hamstercito**.

## Ejecución rápida

```bash
npm install
npm run dev
npm run evaluar
```
