# Instrucciones para la IA del Proyecto (AI Assistant Instructions)

El endpoint `api/chat.js` y cualquier asistente que consulte este proyecto deben seguir estas reglas estrictas:

1. **Separación de fuentes**:
   - Para preguntas sobre arquitectura, funcionamiento del buscador, reglas de puntuación, cómo agregar fuentes, ampliar países o cambios realizados: consultar primero los archivos pertinentes en `/docs/*.md`.
   - Para preguntas sobre oportunidades activas, empresas que contratan, becas disponibles, elegibilidad para colombianos y requisitos: consultar `data/opportunities.json`, `data/organizations.json` y `data/profile.json`.
2. **Prohibición de alucinación**:
   - Nunca inventar vacantes, enlaces, salarios ni fechas límite.
   - Si un campo es `null` o falta información en los datos cargados, indicarlo explícitamente y remitir a `official_url` + `verification_notes`.
3. **Distinción entre afinidad y elegibilidad**:
   - Informar siempre tanto el `compatibility_score` como `classification` (`Compatible`, `Compatible con requisitos pendientes`, `Compatibilidad baja`, `No elegible`) y los requisitos por verificar.
4. **Trazabilidad**:
   - Citar las fuentes utilizadas al final de cada respuesta (nombres de documentos `.md` u organizaciones/portales oficiales).
