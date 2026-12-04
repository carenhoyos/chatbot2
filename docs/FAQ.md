# Preguntas Frecuentes (FAQ)

**¿Por qué algunas oportunidades no muestran salario numérico ni fecha límite?**  
Porque la plataforma prohíbe inventar datos. Cuando una empresa o beca varía el salario según el país o la cohorte, el campo se mantiene en `null` y se explica qué verificar en el portal oficial.

**¿Por qué una beca con 85% de afinidad dice "Compatible con requisitos pendientes"?**  
Porque la afinidad académica/técnica con Ingeniería Biomédica es muy alta, pero existen requisitos que debes confirmar antes de postular, como presentar examen oficial IELTS/TOEFL o verificar si la convocatoria de esa cohorte exige experiencia laboral previa.

**¿Cómo agrego una nueva vacante que encontré en LinkedIn o Workday?**  
Verifica primero la oferta en el portal oficial de la empresa o universidad, haz clic en **Agregar oportunidad** en la plataforma e ingresa los datos y la URL oficial; el sistema validará duplicados y calculará tu compatibilidad automáticamente.

**¿Cómo agrego nuevos países o reglas de compatibilidad?**  
Actualiza `priority_countries` en `data/profile.json`, añade el país en `parseNaturalQuery()` dentro de `lib/buscar.js` y ajusta las ponderaciones en `lib/scoring.js`.
