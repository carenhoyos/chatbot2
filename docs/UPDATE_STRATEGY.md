# Estrategia de Actualización (Update Strategy)

Para mantener las oportunidades vigentes sin sacrificar verificabilidad:

1. **Ciclo de revisión recomendada**:
   - **Mensual**: Revisar portales de becas anuales (DAAD, Erasmus Mundus, Fulbright, COLFUTURO, ETH, TU Delft, EPFL) entre septiembre y febrero.
   - **Quincenal**: Revisar vacantes activas en portales Workday de MedTech (Siemens Healthineers, Medtronic, Philips, Boston Scientific, Stryker) y EURAXESS (MSCA).
2. **Actualización desde la interfaz o API**:
   - Usar el formulario **Registrar oportunidad verificada** en la plataforma (conectado a `POST /api/opportunities`) para agregar vacantes puntuales con fecha límite exacta, salario confirmado y URL directa de la oferta.
   - Registrar siempre `last_verified` en formato `YYYY-MM-DD`.
3. **Depuración de vacantes cerradas**:
   - Actualizar `application_deadline` o marcar `status` como cerrado cuando una convocatoria expire; el sistema de validación impide mostrar vacantes vencidas como activas.
