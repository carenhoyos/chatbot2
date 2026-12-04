# Reglas de Elegibilidad (Eligibility Rules)

La elegibilidad para una aspirante colombiana recién graduada del ITM (octubre de 2024) con Inglés C1 se evalúa de manera estricta en `lib/scoring.js`:

1. **Ciudadanía colombiana (`eligibility_for_colombians`)**:
   - Se verifica explícitamente si la convocatoria acepta colombianos (p. ej., DAAD Colombia, Erasmus+ país socio, Fulbright Colombia, COLFUTURO, Minciencias, PAHO, WHO).
   - En vacantes corporativas en EE. UU. o Europa (p. ej., GE HealthCare EEDP en EE. UU. o Siemens Healthineers en Alemania), si el patrocinio de visa no está garantizado en el portal, `visa_sponsorship` permanece `null` y el sistema agrega una alerta en `verification_needed`.
2. **Ventana de recién graduado**:
   - Para PAHO (hasta 2 años tras graduación) y DAAD / Minciencias, la graduación de octubre de 2024 cumple directamente.
   - Para WHO, la ventana varía entre 6 y 18 meses según oficina o requiere matrícula activa; el sistema marca esta verificación como crítica.
3. **Acceso a doctorado**:
   - En redes MSCA europeas, el sistema advierte cuando la universidad anfitriona suele solicitar título de Maestría previo.
4. **Certificación oficial de idioma**:
   - Aunque el perfil tiene Inglés C1, las becas universitarias exigen examen oficial vigente (IELTS académico o TOEFL iBT).
