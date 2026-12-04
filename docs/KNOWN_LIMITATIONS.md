# Limitaciones Conocidas (Known Limitations)

1. **Portales dinámicos sin API pública**: Las empresas MedTech (Siemens Healthineers, Medtronic, Philips, GE HealthCare, Boston Scientific, Stryker, Roche, J&J) alojan vacantes individuales en portales Workday/SuccessFactors protegidos contra scraping directo; por ello se indexan sus rutas oficiales de Early Career/Graduate y se requiere verificación en vivo de vacantes abiertas por país.
2. **Fechas límite variables por ciclo**: Las convocatorias anuales de becas (DAAD, Erasmus Mundus, ETH ESOP, TU Delft, Fulbright, COLFUTURO) cambian sus fechas exactas cada cohorte anual; cuando no hay fecha fija confirmada, `application_deadline` permanece en `null`.
3. **Persistencia en entorno efímero**: Los cambios guardados en `data/opportunities.json` y `data/profile.json` persisten en el disco del contenedor actual, pero en entornos efímeros sin volumen persistente requieren respaldo en repositorio o base de datos externa.
4. **Confirmación de idioma y visa**: El idioma alemán o la disponibilidad de patrocinio de visa dependen de cada requisición específica en el portal oficial.
