import express from "express";
import path from "node:path";
import chatHandler from "./api/chat.js";
import { searchOpportunities } from "./lib/buscar.js";
import {
  cargarTrozos,
  invalidarIndice,
  loadDocsIndex,
  loadOpportunities,
  loadOrganizations,
  loadProfile,
  saveOpportunities,
  saveProfile,
} from "./lib/cargar.js";
import { OPPORTUNITY_TYPES, validateOpportunity } from "./lib/validation.js";

const app = express();
const PORT = 3000;
const HOST = "0.0.0.0";

app.use(express.json({ limit: "1mb" }));
app.use("/src/assets", express.static(path.join(process.cwd(), "src", "assets")));

app.all("/api/chat", (req, res, next) => {
  Promise.resolve(chatHandler(req, res)).catch(next);
});

app.get("/api/opportunities", (req, res) => {
  const profile = loadProfile();
  const all = loadOpportunities(profile);

  const result = searchOpportunities(all, {
    q: String(req.query.q || "").trim(),
    category: String(req.query.category || "").trim(),
    country: String(req.query.country || "").trim(),
    modality: String(req.query.modality || "").trim(),
    experience: String(req.query.experience || "").trim(),
    paidOnly: req.query.paidOnly === "true",
    fullScholarship: req.query.fullScholarship === "true",
    international: req.query.international === "true",
    recentGrad: req.query.recentGrad === "true",
    visa: req.query.visa === "true",
    organization: String(req.query.organization || "").trim(),
    eligibilityStatus: String(req.query.eligibilityStatus || "").trim(),
    sort: String(req.query.sort || "compatibility").trim(),
    useNaturalLanguage: req.query.nl !== "false",
  });

  const countries = [...new Set(all.map((o) => o.country).filter(Boolean))].sort();
  const categoryCounts = {};
  for (const t of OPPORTUNITY_TYPES) categoryCounts[t] = 0;
  for (const o of all) {
    categoryCounts[o.opportunity_type] = (categoryCounts[o.opportunity_type] || 0) + 1;
  }

  res.json({
    total: result.items.length,
    totalDatabase: all.length,
    items: result.items,
    intent: result.intent,
    appliedFilters: result.appliedFilters,
    facets: {
      categories: OPPORTUNITY_TYPES,
      categoryCounts,
      countries,
      modalities: ["Presencial", "Híbrida", "Remota"],
    },
  });
});

app.get("/api/opportunities/:id", (req, res) => {
  const all = loadOpportunities();
  const found = all.find((o) => o.opportunity_id === req.params.id);
  if (!found) return res.status(404).json({ error: "Oportunidad no encontrada." });
  return res.json(found);
});

app.post("/api/opportunities", (req, res) => {
  const profile = loadProfile();
  const existing = loadOpportunities(profile);
  const check = validateOpportunity(req.body, existing);

  if (!check.valid) {
    const isDup = check.errors.some((e) => e.includes("duplicado"));
    return res.status(isDup ? 409 : 400).json({ error: check.errors.join(" "), details: check.errors });
  }

  const updated = [...existing, check.record];
  saveOpportunities(updated);
  invalidarIndice();

  const reloaded = loadOpportunities(profile).find((o) => o.opportunity_id === check.record.opportunity_id);
  return res.status(201).json(reloaded);
});

app.get("/api/profile", (_req, res) => {
  res.json(loadProfile());
});

app.put("/api/profile", (req, res) => {
  const current = loadProfile();
  const body = req.body || {};
  const next = {
    ...current,
    ...(typeof body.full_title === "string" && body.full_title.trim() ? { full_title: body.full_title.trim().slice(0, 120) } : {}),
    ...(typeof body.degree === "string" && body.degree.trim() ? { degree: body.degree.trim().slice(0, 120) } : {}),
    ...(typeof body.institution === "string" && body.institution.trim() ? { institution: body.institution.trim().slice(0, 140) } : {}),
    ...(Array.isArray(body.competencies)
      ? {
          competencies: body.competencies
            .map((c) => String(c).trim())
            .filter(Boolean)
            .slice(0, 30),
        }
      : {}),
    ...(Array.isArray(body.priority_countries)
      ? {
          priority_countries: body.priority_countries
            .map((c) => String(c).trim())
            .filter(Boolean)
            .slice(0, 25),
        }
      : {}),
  };

  saveProfile(next);
  res.json(next);
});

app.get("/api/organizations", (req, res) => {
  const sector = String(req.query.sector || "").trim();
  const q = String(req.query.q || "").trim().toLowerCase();
  let orgs = loadOrganizations();
  if (sector) orgs = orgs.filter((o) => o.sector === sector);
  if (q) {
    orgs = orgs.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        o.country.toLowerCase().includes(q) ||
        o.focus.some((f) => f.toLowerCase().includes(q))
    );
  }
  res.json({ total: orgs.length, items: orgs });
});

app.get("/api/docs", (_req, res) => {
  const docs = loadDocsIndex().map(({ slug, archivo, titulo }) => ({ slug, archivo, titulo }));
  res.json({ total: docs.length, docs });
});

app.get("/api/docs/:slug", (req, res) => {
  const docs = loadDocsIndex();
  const slug = String(req.params.slug || "").replace(/\.md$/, "");
  const doc = docs.find((d) => d.slug === slug);
  if (!doc) return res.status(404).json({ error: "Documento no encontrado." });
  return res.json(doc);
});

app.get("/api/temas", (_req, res) => {
  try {
    const trozos = cargarTrozos();
    const vistos = new Set();
    const temas = [];
    for (const t of trozos) {
      if (t.tipo === "datos" && !vistos.has(t.url)) {
        vistos.add(t.url);
        temas.push({ archivo: t.url, titulo: t.titulo });
      }
    }
    res.json({ temas });
  } catch (err) {
    console.error(err);
    res.status(500).json({ temas: [] });
  }
});

app.get(["/", "/index.html"], (_req, res) => {
  res.sendFile(path.join(process.cwd(), "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
