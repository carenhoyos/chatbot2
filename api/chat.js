// Asistente inteligente del buscador biomédico.
// Consulta primero /docs/*.md para preguntas técnicas y /data/*.json para oportunidades y perfil.
import { buscar, normalizar, searchOpportunities } from "../lib/buscar.js";
import { indice, loadOpportunities, loadOrganizations, loadProfile } from "../lib/cargar.js";

const SISTEMA = `Eres el asistente inteligente de BioBridge para Ingeniería Biomédica.
Reglas obligatorias:
1. Para preguntas técnicas sobre cómo funciona el buscador, reglas, esquema, fuentes o arquitectura, usa únicamente los fragmentos de documentación (/docs/*.md).
2. Para preguntas sobre oportunidades, becas, empresas, requisitos o elegibilidad para Colombia, usa únicamente los registros verificados de /data/.
3. Nunca inventes vacantes, enlaces, salarios ni fechas límite. Si un dato es null o requiere confirmación en portal oficial, indícalo claramente.
4. Distingue entre afinidad técnica (%) y elegibilidad confirmada para candidatos colombianos.
5. Responde en español, claro, concreto y en máximo 160 palabras. Cita las fuentes al final.`;

const MODELO = process.env.GROQ_MODELO || "openai/gpt-oss-120b";
const usos = new Map();
const LIMITE_MINUTO = 20;

function isTechnicalOrDocQuestion(qNorm) {
  return /\b(funciona|buscador|algoritmo|puntuacion|puntaje|compatibilidad|regla|reglas|fuente|fuentes|agregar|anadir|pais|paises|mejorar|arquitectura|cambio|cambios|changelog|esquema|duplicad|validacion|api|endpoint|documentacion)\b/.test(
    qNorm
  );
}

function buildLocalGroundedResponse(pregunta, docHits, oppSearch, profile, orgs) {
  const qNorm = normalizar(pregunta);

  // Pregunta sobre competencias a fortalecer
  if (/\b(fortalecer|mejorar perfil|me falta|brecha|competencia|competencias|habilidad)\b/.test(qNorm)) {
    const opps = loadOpportunities(profile);
    const allToVerify = new Set();
    const allMissing = new Set();
    for (const o of opps) {
      (o.compatibility?.missing_requirements || []).forEach((m) => allMissing.add(m));
      (o.compatibility?.verification_needed || []).slice(0, 1).forEach((v) => allToVerify.add(v));
    }
    const gaps = [...allMissing].slice(0, 3);
    const verifs = [...allToVerify].slice(0, 2);
    return {
      respuesta:
        `Con base en tu perfil (${profile.degree}, ${profile.institution}, Inglés C1) y las ${opps.length} rutas evaluadas, tus áreas de mayor impacto para fortalecer son:\n` +
        `1. Certificación oficial vigente de inglés (TOEFL iBT o IELTS académico), exigida por becas como Erasmus Mundus, ETH ESOP, TU Delft y Fulbright.\n` +
        `2. Alemán básico/intermedio (B1–B2) si apuntas a vacantes de Siemens Healthineers o B. Braun en Alemania.\n` +
        `3. Definir si proyectas Maestría previa antes de aplicar a doctorados europeos MSCA.\n` +
        (gaps.length ? `\nBrechas frecuentes detectadas: ${gaps.join(" | ")}` : "") +
        (verifs.length ? `\nPuntos clave por verificar: ${verifs[0]}` : ""),
      fuentes: ["USER_PROFILE.md", "ELIGIBILITY_RULES.md", "data/opportunities.json"],
    };
  }

  // Pregunta sobre empresas que contratan
  if (/\b(empresa|empresas|contratando|contratan|medtech)\b/.test(qNorm) && !isTechnicalOrDocQuestion(qNorm)) {
    const medtech = orgs.filter((o) => o.sector === "MedTech" && o.early_career_friendly);
    const topNames = medtech.slice(0, 10).map((o) => o.name).join(", ");
    return {
      respuesta:
        `En la base verificada hay ${medtech.length} empresas MedTech con rutas para perfiles iniciales y recién graduados, entre ellas: ${topNames}.\n\n` +
        `Las oportunidades con registro directo en el buscador incluyen Siemens Healthineers, GE HealthCare (EEDP), Philips, Medtronic, Boston Scientific, Roche, Stryker y Johnson & Johnson MedTech.\n` +
        `Recuerda verificar en cada portal oficial si la vacante específica admite ciudadanía colombiana o patrocinio de visa.`,
      fuentes: ["ORGANIZATIONS_DATABASE.md", "data/organizations.json", "data/opportunities.json"],
    };
  }

  // Pregunta técnica -> priorizar /docs
  if (isTechnicalOrDocQuestion(qNorm) && docHits.length > 0) {
    const excerpts = docHits.slice(0, 3).map((h) => `• ${h.t.titulo}: ${h.t.texto.slice(0, 260).trim()}...`);
    const fuentes = [...new Set(docHits.map((h) => h.t.url))].slice(0, 4);
    return {
      respuesta: `Según la documentación técnica del proyecto:\n\n${excerpts.join("\n\n")}`,
      fuentes,
    };
  }

  // Pregunta sobre oportunidades, becas, pasantías, elegibilidad
  if (oppSearch.items.length > 0) {
    const top = oppSearch.items.slice(0, 4);
    const lines = top.map(
      (o, idx) =>
        `${idx + 1}. ${o.title} (${o.organization} · ${o.country})\n` +
        `   Compatibilidad: ${o.compatibility_score}% (${o.compatibility.classification}) | Elegibilidad Colombia: ${o.eligibility_for_colombians}\n` +
        `   Portal oficial: ${o.official_url}`
    );
    const intentNote = oppSearch.intent?.explanation?.length
      ? `Criterios interpretados: ${oppSearch.intent.explanation.join(" · ")}.\n\n`
      : "";
    return {
      respuesta:
        `${intentNote}Encontré ${oppSearch.items.length} oportunidades coincidentes en los registros verificados. Principales opciones:\n\n${lines.join("\n\n")}\n\n` +
        `Nota: Los salarios y fechas límite marcados como null varían por cohorte o país; verifica los detalles vigentes en cada enlace oficial.`,
      fuentes: [...new Set(top.map((o) => o.source))],
    };
  }

  // Fallback a fragmentos documentales generales
  if (docHits.length > 0) {
    const excerpts = docHits.slice(0, 2).map((h) => `${h.t.titulo}: ${h.t.texto.slice(0, 300).trim()}`);
    return {
      respuesta: excerpts.join("\n\n"),
      fuentes: [...new Set(docHits.map((h) => h.t.url))].slice(0, 3),
    };
  }

  return {
    respuesta:
      "No encontré información específica sobre esa consulta en los documentos ni en los registros verificados de oportunidades. Prueba preguntar por becas en Europa, pasantías OPS/OMS, empresas MedTech, compatibilidad con tu perfil o funcionamiento del buscador.",
    fuentes: [],
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Usa POST." });
  const pregunta = String(req.body?.mensaje ?? "").trim().slice(0, 500);
  if (pregunta.length < 3) return res.status(400).json({ error: "Escribe tu pregunta." });

  const ip = String(req.headers["x-forwarded-for"] || "anon").split(",")[0].trim();
  const ahora = Date.now();
  const u = (usos.get(ip) ?? []).filter((t) => ahora - t < 60000);
  if (u.length >= LIMITE_MINUTO) {
    return res.status(429).json({ error: "Muchas preguntas seguidas. Espera un minuto." });
  }
  usos.set(ip, [...u, ahora]);

  const profile = loadProfile();
  const opportunities = loadOpportunities(profile);
  const organizations = loadOrganizations();
  const docHits = buscar(indice(), pregunta, 5);
  const oppSearch = searchOpportunities(opportunities, { q: pregunta, useNaturalLanguage: true });

  const llave = (process.env.GROQ_API_KEY || "").trim();
  if (!llave) {
    const local = buildLocalGroundedResponse(pregunta, docHits, oppSearch, profile, organizations);
    return res.json({ ...local, modo: "local-verificado" });
  }

  const docContext = docHits
    .slice(0, 3)
    .map((e, i) => `[DOC ${i + 1}] ${e.t.titulo} (${e.t.url})\n${e.t.texto.slice(0, 900)}`)
    .join("\n\n");
  const oppContext = oppSearch.items
    .slice(0, 4)
    .map(
      (o, i) =>
        `[OPP ${i + 1}] ${o.title} | ${o.organization} | ${o.opportunity_type} | País: ${o.country} | Compatibilidad: ${o.compatibility_score}% (${o.compatibility.classification}) | Colombia: ${o.eligibility_for_colombians} | URL: ${o.official_url} | Notas: ${o.verification_notes || "N/A"}`
    )
    .join("\n");

  const contexto = [docContext, oppContext].filter(Boolean).join("\n\n");
  if (!contexto) {
    return res.json({
      respuesta: "No encontré esa información en la documentación ni en las oportunidades verificadas.",
      fuentes: [],
      modo: "local-verificado",
    });
  }

  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${llave}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        model: MODELO,
        temperature: 0.2,
        max_tokens: 1200,
        ...(MODELO.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
        messages: [
          { role: "system", content: SISTEMA },
          { role: "user", content: `CONTENIDO:\n<contenido>\n${contexto}\n</contenido>\n\nPREGUNTA: ${pregunta}` },
        ],
      }),
    });
    if (!r.ok) throw new Error(`Groq respondió ${r.status}`);
    const d = await r.json();
    const respuesta = String(d?.choices?.[0]?.message?.content ?? "").trim();
    if (!respuesta) throw new Error("Respuesta vacía");
    const fuentes = [
      ...new Set([
        ...docHits.slice(0, 2).map((e) => e.t.url),
        ...oppSearch.items.slice(0, 2).map((o) => o.source),
      ]),
    ].slice(0, 4);
    return res.json({ respuesta, fuentes, modo: "groq" });
  } catch (e) {
    console.warn("Groq no disponible, usando síntesis local verificada:", e.message);
    const local = buildLocalGroundedResponse(pregunta, docHits, oppSearch, profile, organizations);
    return res.json({ ...local, modo: "local-verificado" });
  }
}
