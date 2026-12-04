# Visión General del Proyecto (Project Overview)

## Propósito

Transformar una plantilla básica de chatbot documental en una plataforma integral de inteligencia de oportunidades académicas y profesionales para perfiles de **Ingeniería Biomédica** recién graduados desde Colombia hacia el mundo.

## Problema que resuelve

Las vacantes y convocatorias relevantes para una ingeniera biomédica rara vez usan únicamente la etiqueta "Ingeniero Biomédico". Aparecen bajo títulos como *Field Service Engineer*, *Quality Engineer*, *Clinical Application Specialist*, *Validation Engineer*, *Healthcare Data Analyst*, *Life Sciences Engineering* o *Health Technologies Intern*. Adicionalmente, un alto porcentaje de vacantes internacionales no aclara de inmediato si admite ciudadanía colombiana o patrocinio de visa.

## Alcance funcional

1. **Búsqueda híbrida (estructurada + lenguaje natural)**: Interpreta consultas en español o inglés y expande sinónimos biomédicos bilingües.
2. **Clasificación en 5 categorías**: Becas y financiación, pasantías, empleos junior/entry-level, programas para recién graduados e investigación.
3. **Motor de compatibilidad transparente (0–100%)**: Separa la afinidad técnica de la elegibilidad migratoria/académica real.
4. **Trazabilidad y cero alucinaciones**: Solo registra URLs oficiales verificadas y conserva campos sin confirmar como `null`.
5. **Asistente IA con Robotcito y Hamstercito**: Responde dudas técnicas consultando `/docs/*.md` y dudas sobre vacantes consultando `/data/opportunities.json`.
