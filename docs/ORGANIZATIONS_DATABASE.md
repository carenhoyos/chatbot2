# Base de Organizaciones Objetivo (Organizations Database)

El archivo `data/organizations.json` centraliza **39 organizaciones iniciales** divididas en cuatro sectores, consultables vía `GET /api/organizations` y desde la pestaña **Organizaciones** de la interfaz:

- **Empresas de tecnología médica (16)**: Siemens Healthineers, GE HealthCare, Philips, Medtronic, Boston Scientific, Johnson & Johnson MedTech, Abbott, Roche, Stryker, Baxter, B. Braun, Zimmer Biomet, Edwards Lifesciences, Intuitive Surgical, Thermo Fisher Scientific y Danaher.
- **Universidades y centros de investigación (12)**: Stanford University, MIT, Harvard University, ETH Zürich, TU Delft, University of Oxford, University of Cambridge, Imperial College London, EPFL, Johns Hopkins University, University of Toronto y National University of Singapore (NUS).
- **Organizaciones y programas internacionales (9)**: DAAD, Erasmus+ / Erasmus Mundus, Fulbright Colombia, MSCA, European Research Council (ERC), NIH, WHO, PAHO/OPS y UNESCO.
- **Organizaciones nacionales en Colombia (2)**: COLFUTURO y Minciencias Colombia.

Cada registro incluye `sector`, `country`, `focus`, `official_url` y `early_career_friendly`.
