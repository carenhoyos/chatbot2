// Sistema de clasificación y puntuación de compatibilidad profesional (0-100%).
import { isExpiredDeadline } from "./validation.js";

function norm(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const DOMAIN_KEYWORDS = [
  "biomedic",
  "bioingenier",
  "bioengineering",
  "clinical engineering",
  "ingenieria clinica",
  "dispositivos medicos",
  "medical device",
  "electromedicina",
  "equipos medicos",
  "hospitalar",
  "salud",
  "health",
  "medtech",
  "biotecnologia",
  "biociencias",
  "biotech",
  "senales",
  "signals",
  "eeg",
  "electrofisiologia",
  "neuro",
  "datos clinicos",
  "clinical data",
  "inteligencia artificial",
  "machine learning",
  "quality",
  "calidad",
  "regulator",
  "validation",
  "validacion",
  "field service",
  "gestion tecnologica",
  "i+d",
  "r&d",
];

export function evaluateCompatibility(opportunity, profile) {
  const fullText = norm(
    [
      opportunity.title,
      opportunity.professional_area,
      opportunity.description,
      opportunity.required_degree,
      ...(opportunity.responsibilities || []),
      ...(opportunity.requirements || []),
      ...(opportunity.accepted_profiles || []),
    ].join(" ")
  );

  const fulfilled = [];
  const missing = [];
  const toVerify = [];

  // 1. Afinidad con Ingeniería Biomédica (0-25 pts)
  let affinityPts = 0;
  const acceptedText = norm((opportunity.accepted_profiles || []).join(" ") + " " + (opportunity.required_degree || ""));
  if (acceptedText.includes("biomedic") || acceptedText.includes("bioingenier") || acceptedText.includes("bioengineering")) {
    affinityPts = 25;
    fulfilled.push("Título profesional en Ingeniería Biomédica (ITM) directamente aceptado.");
  } else if (fullText.includes("biomedic") || fullText.includes("medtech") || fullText.includes("salud") || fullText.includes("health")) {
    affinityPts = 20;
    fulfilled.push("Área profesional afín a tecnología médica, biociencias o sector salud.");
  } else if (fullText.includes("stem") || fullText.includes("ingenier")) {
    affinityPts = 14;
    fulfilled.push("Perfil STEM / Ingeniería compatible con la convocatoria.");
  } else {
    affinityPts = 6;
  }

  // 2. Competencias técnicas del perfil (0-20 pts)
  const profileComps = profile?.competencies || [];
  const matchedComps = [];
  for (const comp of profileComps) {
    const words = norm(comp)
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !["para", "ciclo", "vida", "sector", "salud"].includes(w));
    if (words.some((w) => fullText.includes(w))) {
      matchedComps.push(comp);
    }
  }
  const extraDomainHits = DOMAIN_KEYWORDS.filter((kw) => fullText.includes(kw)).length;
  const compPts = Math.min(20, Math.round(matchedComps.length * 3 + Math.min(6, extraDomainHits)));
  if (matchedComps.length > 0) {
    fulfilled.push(`Competencias alineadas: ${matchedComps.slice(0, 4).join(", ")}.`);
  }

  // 3. Nivel de experiencia solicitado (0-18 pts)
  let expPts = 10;
  const expText = norm(`${opportunity.experience_level || ""} ${opportunity.minimum_experience || ""}`);
  if (
    expText.includes("recien graduado") ||
    expText.includes("entry") ||
    expText.includes("junior") ||
    expText.includes("0 ano") ||
    expText.includes("0 a 1") ||
    expText.includes("0 a 2") ||
    expText.includes("sin experiencia") ||
    expText.includes("estudiante")
  ) {
    expPts = 18;
    fulfilled.push("Abierta a recién graduados o perfiles junior sin experiencia extensa.");
  } else if (expText.includes("3+") || expText.includes("5 ") || expText.includes("senior")) {
    expPts = 4;
    missing.push(`Experiencia solicitada (${opportunity.minimum_experience || opportunity.experience_level}) supera el perfil recién graduado.`);
  } else {
    expPts = 12;
    toVerify.push("Confirmar flexibilidad frente a experiencia previa específica.");
  }

  // 4. Compatibilidad académica (0-12 pts)
  let acadPts = 12;
  const reqDeg = norm(opportunity.required_degree || "");
  if (reqDeg.includes("doctorado") || reqDeg.includes("phd requerido")) {
    acadPts = 2;
    missing.push("Requiere título de doctorado previo.");
  } else if (reqDeg.includes("maestria") && !reqDeg.includes("pregrado")) {
    acadPts = 6;
    missing.push("Suele exigir Maestría previa (o equivalencia a 300 ECTS) para matrícula doctoral.");
    toVerify.push("Verificar si la ruta acepta pregrado destacado o requiere maestría previa.");
  } else {
    fulfilled.push("Cumple formación académica base (Pregrado en Ingeniería Biomédica + Diplomado en Gestión Tecnológica en Salud).");
  }

  // 5. Requisitos de idioma (0-10 pts)
  let langPts = 10;
  const langText = norm(opportunity.language_requirements || "");
  if (langText.includes("aleman") && !langText.includes("opcional") && !langText.includes("curso previo")) {
    langPts = 6;
    toVerify.push("Algunas vacantes locales requieren alemán adicional además del inglés C1.");
  } else if (langText.includes("frances") && !langText.includes("ingles")) {
    langPts = 5;
    toVerify.push("Requiere dominio de francés.");
  } else {
    fulfilled.push("Cumple idiomas del perfil (Español nativo e Inglés C1).");
  }
  if (langText.includes("ielts") || langText.includes("toefl") || langText.includes("certificado")) {
    toVerify.push("Requiere examen oficial vigente de inglés (IELTS o TOEFL) al momento de postular.");
  }

  // 6. Elegibilidad geográfica y candidatos colombianos (0-10 pts)
  let geoPts = 5;
  const colElig = norm(opportunity.eligibility_for_colombians || "");
  const isColombia = norm(opportunity.country || "").includes("colombia");
  let ineligible = false;

  if (colElig.includes("no elegible")) {
    geoPts = 0;
    ineligible = true;
    missing.push("No elegible para aspirantes desde Colombia según condiciones del programa.");
  } else if (isColombia || colElig.includes("elegible")) {
    geoPts = 10;
    fulfilled.push(`Elegibilidad favorable para Colombia (${opportunity.eligibility_for_colombians || opportunity.country}).`);
  } else if (opportunity.international_candidates_allowed === true) {
    geoPts = 8;
    toVerify.push("Confirmar requisitos de visa de trabajo/estudio y patrocinio para ciudadanía colombiana.");
  } else if (opportunity.international_candidates_allowed === false && !colElig.includes("colombian")) {
    geoPts = 1;
    ineligible = true;
    missing.push("Convocatoria restringida a residentes o ciudadanos locales.");
  } else {
    geoPts = 5;
    toVerify.push("No se ha confirmado autorización laboral o patrocinio de visa para candidatos colombianos.");
  }

  // 7. Beneficios económicos / académicos e I+D+i (0-5 pts)
  let benefitPts = 2;
  const compType = norm(`${opportunity.compensation_type || ""} ${opportunity.scholarship_coverage || ""}`);
  if (opportunity.tuition_coverage === true || compType.includes("beca completa") || compType.includes("remunerado") || compType.includes("salario")) {
    benefitPts = 5;
    fulfilled.push("Cuenta con financiación, beca o remuneración confirmada en su estructura.");
  } else if (compType.includes("autofinanciado")) {
    benefitPts = 1;
    missing.push("No incluye beca automática; requiere beca externa (p. ej. COLFUTURO o Chevening).");
  } else {
    benefitPts = 3;
    toVerify.push("Verificar monto de remuneración o estipendio en la convocatoria vigente.");
  }

  // Caducidad
  const expired = isExpiredDeadline(opportunity.application_deadline);
  if (expired) {
    missing.push(`Fecha límite vencida (${opportunity.application_deadline}).`);
  }

  // Notas específicas de verificación
  if (opportunity.verification_notes) {
    toVerify.push(opportunity.verification_notes);
  }

  const rawScore = Math.max(0, Math.min(100, affinityPts + compPts + expPts + acadPts + langPts + geoPts + benefitPts));
  const score = expired ? Math.min(rawScore, 25) : rawScore;

  // Clasificación estricta: distinguir afinidad de elegibilidad
  let classification = "Compatible con requisitos pendientes";
  let feasibility = "Por verificar";

  if (ineligible || expired) {
    classification = "No elegible";
    feasibility = "Baja";
  } else if (missing.length === 0 && toVerify.length <= 2 && score >= 75) {
    classification = "Compatible";
    feasibility = "Alta";
  } else if (score >= 60) {
    classification = "Compatible con requisitos pendientes";
    feasibility = toVerify.length > 0 ? "Media — requiere verificación" : "Alta";
  } else if (score >= 40) {
    classification = "Compatibilidad baja";
    feasibility = "Baja";
  } else {
    classification = "No elegible";
    feasibility = "Baja";
  }

  let priority = "Prioridad media";
  if (classification === "Compatible" && score >= 82) {
    priority = "Prioridad alta";
  } else if (classification === "No elegible" || classification === "Compatibilidad baja") {
    priority = "Baja prioridad / revisar restricciones";
  } else if (compType.includes("autofinanciado")) {
    priority = "Explorar con beca externa";
  } else if (score >= 78) {
    priority = "Prioridad alta (verificar detalles)";
  }

  const justification = `${classification} (${score}%): ${
    fulfilled[0] || "Afinidad parcial con Ingeniería Biomédica"
  } ${missing.length ? `Brechas detectadas: ${missing[0]}` : "Sin brechas críticas detectadas."} ${
    toVerify.length ? `Puntos por verificar en el portal oficial: ${toVerify.length}.` : ""
  }`.trim();

  return {
    compatibility_score: score,
    classification,
    justification,
    fulfilled_requirements: fulfilled,
    missing_requirements: missing,
    verification_needed: [...new Set(toVerify)],
    real_application_feasibility: feasibility,
    priority_recommendation: priority,
    breakdown: {
      afinidad_biomedica: affinityPts,
      competencias_tecnicas: compPts,
      nivel_experiencia: expPts,
      compatibilidad_academica: acadPts,
      idiomas: langPts,
      elegibilidad_geografica: geoPts,
      beneficios: benefitPts,
    },
  };
}
