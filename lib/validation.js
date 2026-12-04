// Validación de esquema, URLs seguras, detección de duplicados y control de vigencia.

export const REQUIRED_SCHEMA_FIELDS = [
  "opportunity_id",
  "title",
  "organization",
  "opportunity_type",
  "professional_area",
  "description",
  "responsibilities",
  "requirements",
  "required_degree",
  "experience_level",
  "minimum_experience",
  "accepted_profiles",
  "country",
  "city",
  "modality",
  "salary",
  "salary_currency",
  "compensation_type",
  "scholarship_coverage",
  "tuition_coverage",
  "monthly_stipend",
  "relocation_support",
  "visa_sponsorship",
  "language_requirements",
  "application_deadline",
  "publication_date",
  "start_date",
  "duration",
  "official_url",
  "application_url",
  "source",
  "eligibility_for_colombians",
  "international_candidates_allowed",
  "status",
  "last_verified",
  "compatibility_score",
  "missing_requirements",
  "verification_notes",
];

export const OPPORTUNITY_TYPES = [
  "Becas y financiación académica",
  "Pasantías e internships",
  "Empleos Entry Level y Junior",
  "Programas para recién graduados",
  "Investigación y oportunidades académicas",
];

export function isSafeHttpUrl(value) {
  if (!value || typeof value !== "string") return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function normalizeTextKey(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function normalizeUrlKey(url) {
  if (!isSafeHttpUrl(url)) return "";
  try {
    const u = new URL(url.trim());
    return `${u.hostname.replace(/^www\./, "").toLowerCase()}${u.pathname.replace(/\/+$/, "").toLowerCase()}`;
  } catch {
    return "";
  }
}

export function normalizeOpportunityRecord(raw = {}) {
  const out = {};
  for (const field of REQUIRED_SCHEMA_FIELDS) {
    if (raw[field] !== undefined) {
      out[field] = raw[field];
    } else if (
      field === "responsibilities" ||
      field === "requirements" ||
      field === "accepted_profiles" ||
      field === "missing_requirements"
    ) {
      out[field] = [];
    } else {
      out[field] = null;
    }
  }
  if (!out.opportunity_id) {
    const slug = normalizeTextKey(`${out.organization || "org"}-${out.title || "opp"}`)
      .slice(0, 48)
      .replace(/\s+/g, "-");
    out.opportunity_id = `opp-${slug}-${Date.now().toString(36)}`;
  }
  if (!isSafeHttpUrl(out.official_url)) out.official_url = null;
  if (!isSafeHttpUrl(out.application_url)) out.application_url = out.official_url;
  if (!out.last_verified) out.last_verified = new Date().toISOString().slice(0, 10);
  if (!out.status) out.status = "Requiere verificación en portal oficial";
  return out;
}

export function isExpiredDeadline(deadline, now = new Date()) {
  if (!deadline || typeof deadline !== "string") return false;
  const parsed = Date.parse(deadline);
  if (Number.isNaN(parsed)) return false;
  const todayStart = new Date(now.toISOString().slice(0, 10)).getTime();
  return parsed < todayStart;
}

export function validateOpportunity(raw, existingList = []) {
  const errors = [];
  if (!raw || typeof raw !== "object") {
    return { valid: false, errors: ["El registro debe ser un objeto JSON válido."] };
  }
  const title = String(raw.title || "").trim();
  const org = String(raw.organization || "").trim();
  const type = String(raw.opportunity_type || "").trim();
  if (title.length < 4) errors.push("El campo title es obligatorio (mínimo 4 caracteres).");
  if (org.length < 2) errors.push("El campo organization es obligatorio.");
  if (!OPPORTUNITY_TYPES.includes(type)) {
    errors.push(`opportunity_type debe ser una de: ${OPPORTUNITY_TYPES.join(", ")}.`);
  }
  if (!isSafeHttpUrl(raw.official_url)) {
    errors.push("official_url debe ser una URL http/https válida y oficial.");
  }
  if (raw.application_url && !isSafeHttpUrl(raw.application_url)) {
    errors.push("application_url debe ser una URL http/https válida.");
  }
  if (isExpiredDeadline(raw.application_deadline)) {
    errors.push("La fecha límite ya venció; no se permiten vacantes vencidas como activas.");
  }

  const normalized = normalizeOpportunityRecord(raw);
  const dup = findDuplicate(normalized, existingList);
  if (dup) {
    errors.push(`Posible duplicado detectado con el registro ${dup.opportunity_id} (${dup.title}).`);
  }

  return { valid: errors.length === 0, errors, record: normalized };
}

export function findDuplicate(candidate, existingList = []) {
  const urlKey = normalizeUrlKey(candidate.official_url);
  const titleOrgKey = `${normalizeTextKey(candidate.title)}|${normalizeTextKey(candidate.organization)}|${normalizeTextKey(candidate.country)}`;
  for (const item of existingList) {
    if (candidate.opportunity_id && item.opportunity_id === candidate.opportunity_id) {
      return item;
    }
    const itemUrlKey = normalizeUrlKey(item.official_url);
    if (urlKey && itemUrlKey && urlKey === itemUrlKey) {
      return item;
    }
    const itemKey = `${normalizeTextKey(item.title)}|${normalizeTextKey(item.organization)}|${normalizeTextKey(item.country)}`;
    if (titleOrgKey === itemKey) {
      return item;
    }
  }
  return null;
}

export function deduplicateOpportunities(list = []) {
  const unique = [];
  const duplicates = [];
  for (const raw of list) {
    const rec = normalizeOpportunityRecord(raw);
    const dup = findDuplicate(rec, unique);
    if (dup) {
      duplicates.push({ duplicate_id: rec.opportunity_id, original_id: dup.opportunity_id });
    } else {
      unique.push(rec);
    }
  }
  return { unique, duplicates };
}
