// Búsqueda BM25 + expansión bilingüe de sinónimos biomédicos + intérprete de consultas en lenguaje natural.

const STOP = new Set(
  "para como pero esto esta este esos esas unos unas una uno los las del con por que cual cuales sus mis tus nos les mas muy hay son ser fue era han sin sobre entre desde hasta donde cuando quien quiero puedo puede tengo tiene hacer hago algo todo toda todos todas ese eso aqui alli ahi tambien solo ya si no lo la el en de al y o a se me te su un".split(
    " "
  )
);

const SYNONYM_GROUPS = [
  ["biomedica", "biomedical", "bioingenieria", "bioengineering", "biomedicina"],
  ["electromedicina", "equipos", "dispositivos", "medical", "device", "devices"],
  ["clinica", "clinical", "hospitalaria", "hospital"],
  ["pasantia", "pasantias", "internship", "internships", "practicas", "trainee"],
  ["beca", "becas", "scholarship", "scholarships", "fellowship", "financiacion", "maestria", "master"],
  ["junior", "entry", "recien", "graduado", "graduados", "graduate", "early"],
  ["investigacion", "research", "investigador", "researcher", "laboratory", "laboratorio"],
  ["ia", "inteligencia", "artificial", "machine", "learning", "datos", "data"],
  ["senales", "signals", "eeg", "electrofisiologia", "neurotecnologia"],
  ["calidad", "quality", "regulatorio", "regulatory", "validacion", "validation"],
  ["visa", "patrocinio", "sponsorship", "relocation", "reubicacion"],
  ["alemania", "germany", "aleman"],
  ["suiza", "switzerland"],
  ["paises", "bajos", "holanda", "netherlands"],
  ["estados", "unidos", "usa"],
  ["reino", "unido", "uk", "londres"],
  ["canada", "toronto"],
  ["singapur", "singapore"],
];

const SYN_MAP = new Map();
for (const group of SYNONYM_GROUPS) {
  for (const w of group) {
    SYN_MAP.set(w.slice(0, 6), group.map((g) => g.slice(0, 6)));
  }
}

export function normalizar(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñ\s]/g, " ");
}

export function tokens(texto) {
  return normalizar(texto)
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP.has(t))
    .map((t) => t.slice(0, 6));
}

export function expandirSinonimos(tokenList) {
  const expanded = new Set(tokenList);
  for (const tk of tokenList) {
    const syns = SYN_MAP.get(tk);
    if (syns) syns.forEach((s) => expanded.add(s));
  }
  return [...expanded];
}

export function trocear(texto, max = 900) {
  const partes = String(texto || "").split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const trozos = [];
  let actual = "";
  for (const p of partes) {
    if ((actual + " " + p).length > max && actual) {
      trozos.push(actual);
      actual = p;
    } else {
      actual = actual ? actual + " " + p : p;
    }
  }
  if (actual) trozos.push(actual);
  return trozos.flatMap((t) => (t.length > max * 1.6 ? t.match(new RegExp(`.{1,${max}}`, "gs")) : [t]));
}

export function crearIndice(trozos) {
  const docs = trozos.map((t) => {
    const toks = tokens(`${t.titulo} ${t.titulo} ${t.texto}`);
    const tf = new Map();
    for (const k of toks) tf.set(k, (tf.get(k) || 0) + 1);
    return { t, tf, largo: toks.length };
  });
  const N = docs.length || 1;
  const df = new Map();
  for (const d of docs) for (const k of d.tf.keys()) df.set(k, (df.get(k) || 0) + 1);
  const promedio = docs.reduce((a, d) => a + d.largo, 0) / N || 1;
  return { docs, df, N, promedio };
}

export function buscar(indice, pregunta, n = 5) {
  const raw = [...new Set(tokens(pregunta))];
  const qs = [...new Set(expandirSinonimos(raw))];
  if (!qs.length) return [];
  const k1 = 1.4, b = 0.75;
  const puntos = indice.docs.map((d) => {
    let s = 0;
    let rawHits = 0;
    for (const q of qs) {
      const f = d.tf.get(q);
      if (!f) continue;
      const isRaw = raw.includes(q);
      if (isRaw) rawHits++;
      const weight = isRaw ? 1.0 : 0.65;
      const idf = Math.log(1 + (indice.N - (indice.df.get(q) || 0) + 0.5) / ((indice.df.get(q) || 0) + 0.5));
      s += weight * ((idf * f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.largo) / indice.promedio)));
    }
    return { t: d.t, puntos: s, rawHits };
  });
  const minRawHits = raw.length >= 2 ? 2 : 1;
  return puntos
    .filter((x) => x.puntos >= 1.8 && x.rawHits >= minRawHits)
    .sort((a, b2) => b2.puntos - a.puntos)
    .slice(0, n)
    .map(({ t, puntos: p }) => ({ t, puntos: p }));
}

export function parseNaturalQuery(queryText = "") {
  const q = normalizar(queryText);
  const intent = {
    raw: queryText,
    detectedFilters: {},
    keywords: [],
    sortBy: "compatibility",
    explanation: [],
  };

  if (/\b(beca|becas|scholarship|maestria|doctorado|financiacion)\b/.test(q)) {
    intent.detectedFilters.category = "Becas y financiación académica";
    intent.explanation.push("Categoría: Becas y financiación académica");
  } else if (/\b(pasantia|pasantias|internship|internships|practicas)\b/.test(q)) {
    intent.detectedFilters.category = "Pasantías e internships";
    intent.explanation.push("Categoría: Pasantías e internships");
  } else if (/\b(recien graduad|graduate program|trainee|early career)\b/.test(q)) {
    intent.detectedFilters.recentGrad = true;
    intent.explanation.push("Enfoque: Recién graduados / Early Career");
  } else if (/\b(investigacion|research|fellowship|laboratorio)\b/.test(q)) {
    intent.detectedFilters.category = "Investigación y oportunidades académicas";
    intent.explanation.push("Categoría: Investigación y oportunidades académicas");
  } else if (/\b(empleo|empleos|trabajo|trabajos|entry level|junior|vacante)\b/.test(q)) {
    intent.detectedFilters.category = "Empleos Entry Level y Junior";
    intent.explanation.push("Categoría: Empleos Entry Level y Junior");
  }

  const countries = [
    ["colombia", "Colombia"],
    ["latinoamerica", "Latinoamérica"],
    ["alemania", "Alemania"],
    ["suiza", "Suiza"],
    ["paises bajos", "Países Bajos"],
    ["holanda", "Países Bajos"],
    ["estados unidos", "Estados Unidos"],
    ["canada", "Canadá"],
    ["reino unido", "Reino Unido"],
    ["singapur", "Singapur"],
    ["europa", "Europa"],
  ];
  for (const [needle, label] of countries) {
    if (q.includes(needle)) {
      intent.detectedFilters.country = label;
      intent.explanation.push(`Región/País: ${label}`);
      break;
    }
  }

  if (/\b(internacional|internacionales|extranjero|exterior)\b/.test(q)) {
    intent.detectedFilters.international = true;
    intent.explanation.push("Alcance: Internacional");
  }
  if (/\b(visa|patrocinio|sponsorship)\b/.test(q)) {
    intent.detectedFilters.visa = true;
    intent.explanation.push("Patrocinio de visa requerido");
  }
  if (/\b(remunerad|pagad|salario|estipendio|stipend)\b/.test(q)) {
    intent.detectedFilters.paidOnly = true;
    intent.explanation.push("Solo oportunidades remuneradas o con estipendio");
  }
  if (/\b(completa|completas|full)\b/.test(q) && q.includes("beca")) {
    intent.detectedFilters.fullScholarship = true;
    intent.explanation.push("Beca completa");
  }
  if (/\b(sin experiencia|entry level|no experience|recien graduad)\b/.test(q)) {
    intent.detectedFilters.recentGrad = true;
  }
  if (/\b(remoto|remota|virtual)\b/.test(q)) {
    intent.detectedFilters.modality = "Remota";
    intent.explanation.push("Modalidad: Remota");
  } else if (/\b(hibrid)\b/.test(q)) {
    intent.detectedFilters.modality = "Híbrida";
    intent.explanation.push("Modalidad: Híbrida");
  }

  const orgMatches = [
    "siemens",
    "medtronic",
    "philips",
    "ge healthcare",
    "boston scientific",
    "roche",
    "stryker",
    "johnson",
    "daad",
    "erasmus",
    "fulbright",
    "eth",
    "delft",
    "epfl",
    "imperial",
    "toronto",
    "nus",
    "who",
    "oms",
    "paho",
    "ops",
    "colfuturo",
    "minciencias",
    "msca",
  ];
  for (const o of orgMatches) {
    if (q.includes(o)) {
      intent.detectedFilters.organizationHint = o;
      intent.explanation.push(`Organización: ${o}`);
      break;
    }
  }

  if (/\b(mejor|mejores|recomendad|mi perfil|top)\b/.test(q)) {
    intent.sortBy = "compatibility";
    intent.explanation.push("Ordenado por mayor compatibilidad con tu perfil");
  } else if (/\b(fecha limite|proxima|proximas|deadline|cierre)\b/.test(q)) {
    intent.sortBy = "deadline";
    intent.explanation.push("Prioridad por fechas límite / ciclos próximos");
  }

  intent.keywords = expandirSinonimos(tokens(queryText));
  return intent;
}

export function searchOpportunities(opportunities, params = {}) {
  const {
    q = "",
    category = "",
    country = "",
    modality = "",
    experience = "",
    paidOnly = false,
    fullScholarship = false,
    international = false,
    recentGrad = false,
    visa = false,
    organization = "",
    eligibilityStatus = "",
    sort = "compatibility",
    useNaturalLanguage = true,
  } = params;

  const nl = useNaturalLanguage && q ? parseNaturalQuery(q) : { detectedFilters: {}, keywords: tokens(q), explanation: [] };
  const effectiveCategory = category || nl.detectedFilters.category || "";
  const effectiveCountry = country || nl.detectedFilters.country || "";
  const effectiveModality = modality || nl.detectedFilters.modality || "";
  const effectivePaid = paidOnly || Boolean(nl.detectedFilters.paidOnly);
  const effectiveFullScholarship = fullScholarship || Boolean(nl.detectedFilters.fullScholarship);
  const effectiveInternational = international || Boolean(nl.detectedFilters.international);
  const effectiveRecentGrad = recentGrad || Boolean(nl.detectedFilters.recentGrad);
  const effectiveVisa = visa || Boolean(nl.detectedFilters.visa);
  const effectiveOrg = organization || nl.detectedFilters.organizationHint || "";
  const effectiveSort = sort || nl.sortBy || "compatibility";

  const filtered = opportunities.filter((opp) => {
    if (effectiveCategory && opp.opportunity_type !== effectiveCategory) return false;

    if (effectiveCountry) {
      const cText = normalizar(`${opp.country} ${opp.city}`);
      if (effectiveCountry === "Europa") {
        if (!/(europa|alemania|suiza|paises bajos|reino unido|espana|francia|suecia|dinamarca)/.test(cText)) return false;
      } else if (!cText.includes(normalizar(effectiveCountry))) {
        return false;
      }
    }

    if (effectiveModality && !normalizar(opp.modality).includes(normalizar(effectiveModality))) {
      return false;
    }

    if (experience) {
      if (!normalizar(`${opp.experience_level} ${opp.minimum_experience}`).includes(normalizar(experience))) {
        return false;
      }
    }

    if (effectiveRecentGrad) {
      const exp = normalizar(`${opp.experience_level} ${opp.minimum_experience} ${opp.opportunity_type}`);
      if (!/(recien graduad|entry|junior|0 ano|0 a 1|0 a 2|graduate|estudiante)/.test(exp)) {
        return false;
      }
    }

    if (effectivePaid) {
      const comp = normalizar(`${opp.compensation_type} ${opp.scholarship_coverage} ${opp.monthly_stipend}`);
      if (comp.includes("autofinanciado") && !comp.includes("estipendio")) return false;
      if (!/(remunerad|salario|beca completa|beca con manutencion|estipendio|contrato|credito-beca)/.test(comp)) {
        return false;
      }
    }

    if (effectiveFullScholarship) {
      const cov = normalizar(`${opp.compensation_type} ${opp.scholarship_coverage}`);
      if (!(opp.tuition_coverage === true && /(completa|manutencion|contrato doctoral)/.test(cov))) {
        return false;
      }
    }

    if (effectiveInternational && opp.international_candidates_allowed !== true) {
      return false;
    }

    if (effectiveVisa && opp.visa_sponsorship !== true) {
      return false;
    }

    if (effectiveOrg && !normalizar(opp.organization).includes(normalizar(effectiveOrg))) {
      return false;
    }

    if (eligibilityStatus && opp.compatibility?.classification !== eligibilityStatus) {
      return false;
    }

    return true;
  });

  // Keyword relevance scoring over filtered set
  const rawTokens = tokens(q);
  const expandedTokens = expandirSinonimos(rawTokens);

  const scored = filtered.map((opp) => {
    let textScore = 0;
    if (expandedTokens.length > 0 && !/mejores|mi perfil|recomendad/.test(normalizar(q))) {
      const haystack = normalizar(
        [
          opp.title,
          opp.organization,
          opp.professional_area,
          opp.description,
          opp.country,
          ...(opp.accepted_profiles || []),
          ...(opp.requirements || []),
        ].join(" ")
      );
      for (const tk of expandedTokens) {
        if (haystack.includes(tk)) {
          textScore += rawTokens.includes(tk) ? 3 : 1.5;
        }
      }
    }
    return { opp, textScore };
  });

  // If user typed specific domain keywords (like EEG, Siemens, IA) and there are matches with textScore > 0, keep those prioritized
  const hasSpecificTextFilter =
    expandedTokens.length > 0 &&
    !nl.explanation.length &&
    scored.some((item) => item.textScore > 0);

  const resultItems = hasSpecificTextFilter
    ? scored.filter((item) => item.textScore > 0)
    : scored;

  resultItems.sort((a, b) => {
    if (effectiveSort === "deadline") {
      const da = a.opp.application_deadline ? Date.parse(a.opp.application_deadline) : Number.MAX_SAFE_INTEGER;
      const db = b.opp.application_deadline ? Date.parse(b.opp.application_deadline) : Number.MAX_SAFE_INTEGER;
      if (da !== db) return da - db;
    }
    if (hasSpecificTextFilter && b.textScore !== a.textScore) {
      return b.textScore - a.textScore;
    }
    return (b.opp.compatibility_score || 0) - (a.opp.compatibility_score || 0);
  });

  return {
    items: resultItems.map((x) => x.opp),
    intent: nl,
    appliedFilters: {
      category: effectiveCategory || null,
      country: effectiveCountry || null,
      modality: effectiveModality || null,
      paidOnly: effectivePaid,
      fullScholarship: effectiveFullScholarship,
      international: effectiveInternational,
      recentGrad: effectiveRecentGrad,
      visa: effectiveVisa,
      organization: effectiveOrg || null,
      sort: effectiveSort,
    },
  };
}
