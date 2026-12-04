# Criterios de Puntuación de Compatibilidad (Compatibility Scoring)

Implementado en `lib/scoring.js` mediante `evaluateCompatibility(opportunity, profile)`. La puntuación total suma hasta **100 puntos** distribuidos en 7 dimensiones:

| Dimensión | Puntaje Máximo | Criterio evaluado |
|---|---:|---|
| Afinidad con Ingeniería Biomédica | 25 | Coincidencia directa con Ingeniería Biomédica, Bioingeniería, MedTech o STEM |
| Competencias técnicas | 20 | Coincidencia contra las 15 competencias de `data/profile.json` y palabras clave técnicas |
| Nivel de experiencia | 18 | Prioriza recién graduados, Entry Level, Junior y rangos de 0 a 2 años |
| Compatibilidad académica | 12 | Pregrado ITM + Diplomado vs. exigencia de Maestría o Doctorado previo |
| Requisitos de idioma | 10 | Español nativo + Inglés C1 frente a requisitos de alemán, francés o exámenes IELTS/TOEFL |
| Elegibilidad geográfica | 10 | Elegibilidad confirmada para Colombia o admisión de candidatos internacionales |
| Beneficios económicos / académicos | 5 | Beca completa, matrícula cubierta o contrato remunerado vs. autofinanciación |

## Umbrales de clasificación

- **Compatible**: `score >= 75`, sin brechas críticas y con máximo 2 puntos menores de verificación.
- **Compatible con requisitos pendientes**: `score >= 60` con requisitos por verificar (p. ej. patrocinio de visa por vacante o examen TOEFL/IELTS).
- **Compatibilidad baja**: `40 <= score < 60`.
- **No elegible**: Restricción geográfica/ciudadanía incompatible o fecha límite vencida (`score` limitado a `25%`).
