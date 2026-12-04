// Carga y normaliza oportunidades, organizaciones, perfil y documentación Markdown (/docs y /datos).
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { trocear, crearIndice } from "./buscar.js";
import { evaluateCompatibility } from "./scoring.js";
import { deduplicateOpportunities } from "./validation.js";

const DATA_DIR = path.join(process.cwd(), "data");
const DOCS_DIR = path.join(process.cwd(), "docs");
const DATOS_DIR = path.join(process.cwd(), "datos");

function readJsonSafe(filePath, fallback) {
  try {
    if (!existsSync(filePath)) return fallback;
    return JSON.parse(readFileSync(filePath, "utf8"));
  } catch (err) {
    console.error(`Error leyendo ${filePath}:`, err);
    return fallback;
  }
}

export function loadProfile() {
  return readJsonSafe(path.join(DATA_DIR, "profile.json"), {
    full_title: "Ingeniera Biomédica",
    competencies: [],
  });
}

export function saveProfile(nextProfile) {
  writeFileSync(path.join(DATA_DIR, "profile.json"), JSON.stringify(nextProfile, null, 2), "utf8");
  cache = null;
  return nextProfile;
}

export function loadOrganizations() {
  return readJsonSafe(path.join(DATA_DIR, "organizations.json"), []);
}

export function loadOpportunities(profile = loadProfile()) {
  const raw = readJsonSafe(path.join(DATA_DIR, "opportunities.json"), []);
  const { unique } = deduplicateOpportunities(raw);
  return unique.map((opp) => {
    const evaluation = evaluateCompatibility(opp, profile);
    return {
      ...opp,
      compatibility_score: evaluation.compatibility_score,
      missing_requirements: evaluation.missing_requirements,
      compatibility: evaluation,
    };
  });
}

export function saveOpportunities(opportunitiesList) {
  const clean = opportunitiesList.map(({ compatibility: _c, ...rest }) => rest);
  writeFileSync(path.join(DATA_DIR, "opportunities.json"), JSON.stringify(clean, null, 2), "utf8");
  cache = null;
}

export function loadDocsIndex() {
  if (!existsSync(DOCS_DIR)) return [];
  return readdirSync(DOCS_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((archivo) => {
      const texto = readFileSync(path.join(DOCS_DIR, archivo), "utf8");
      const titulo = (texto.match(/^#\s+(.+)$/m) || [, archivo])[1].trim();
      const slug = archivo.replace(/\.md$/, "");
      return { slug, archivo, titulo, texto };
    });
}

export function cargarTrozos(carpeta = DATOS_DIR) {
  const trozos = [];
  if (!existsSync(carpeta)) return trozos;
  for (const archivo of readdirSync(carpeta).filter((f) => f.endsWith(".md")).sort()) {
    const texto = readFileSync(path.join(carpeta, archivo), "utf8");
    const titulo = (texto.match(/^#\s+(.+)$/m) || [, archivo])[1].trim();
    trocear(texto.replace(/^#\s+.+$/m, "").trim()).forEach((t, i) =>
      trozos.push({ id: `datos:${archivo}:${i}`, titulo, url: archivo, tipo: "datos", texto: t })
    );
  }
  return trozos;
}

export function cargarBaseCompleta() {
  const trozos = cargarTrozos(DATOS_DIR);
  if (existsSync(DOCS_DIR)) {
    for (const archivo of readdirSync(DOCS_DIR).filter((f) => f.endsWith(".md")).sort()) {
      const texto = readFileSync(path.join(DOCS_DIR, archivo), "utf8");
      const titulo = (texto.match(/^#\s+(.+)$/m) || [, archivo])[1].trim();
      trocear(texto.replace(/^#\s+.+$/m, "").trim()).forEach((t, i) =>
        trozos.push({ id: `documentacion:${archivo}:${i}`, titulo, url: archivo, tipo: "documentacion", texto: t })
      );
    }
  }
  const opps = loadOpportunities();
  for (const o of opps) {
    const summary = `${o.title} (${o.organization}) | Categoría: ${o.opportunity_type} | País: ${o.country} | Modalidad: ${o.modality} | Elegibilidad Colombia: ${o.eligibility_for_colombians} | Compatibilidad: ${o.compatibility_score}% (${o.compatibility.classification}) | URL oficial: ${o.official_url} | ${o.description}`;
    trozos.push({
      id: `opp:${o.opportunity_id}`,
      titulo: `${o.title} — ${o.organization}`,
      url: o.official_url,
      tipo: "oportunidad",
      texto: summary,
    });
  }
  return trozos;
}

let cache = null;
export const indice = () => (cache ??= crearIndice(cargarBaseCompleta()));
export const invalidarIndice = () => {
  cache = null;
};
