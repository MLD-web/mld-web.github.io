// worker.js — Cloudflare Workers AI (Llama 3 8B) + RAG (Vectorize) + Lead Scoring + CORS
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = env.ALLOWED_ORIGIN || "*";
    const WHATSAPP_LINK =
      env.WHATSAPP_LINK ||
      "https://wa.link/mqakvweb";

    const corsHeaders = {
      "Access-Control-Allow-Origin": allowedOrigin === "*" ? (origin || "*") : allowedOrigin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
      "Content-Type": "application/json; charset=utf-8",
    };

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });

    // ===== ADMIN: Indexar chunks curados (Camino A) =====
    const url = new URL(request.url);
    if (url.pathname === "/admin/index") {
      if (request.method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: corsHeaders });
      }

      const auth = request.headers.get("Authorization") || "";
      const adminKey = env.ADMIN_KEY || "";

      if (!adminKey || auth !== `Bearer ${adminKey}`) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
      }

      // Chunks curados desde https://mld.com.pe/
      const BASE = "https://mld.com.pe/";
      const chunks = [
        {
          id: "mld-hero",
          title: "MLD | Estrategia de Crecimiento Real",
          section: "Hero",
          url: BASE + "#inicio",
          text:
            "MLD | Marca La Diferencia. Estrategia de Crecimiento Real. " +
            "No somos una agencia tradicional. Somos tu partner estratégico de crecimiento digital orientado a resultados de negocio."
        },
        {
          id: "mld-filosofia",
          title: "Nuestra Filosofía",
          section: "Nosotros / Filosofía",
          url: BASE + "#nosotros",
          text:
            "Nuestra Filosofía: (1) Estrategia antes que táctica: nada se ejecuta sin hipótesis clara, objetivo medible y porqué de negocio. " +
            "(2) Datos + criterio humano: métricas, experimentación e IA filtradas por pensamiento estratégico. " +
            "(3) Crecimiento sostenible: sistemas que escalan a largo plazo."
        },
        {
          id: "mld-que-hacemos",
          title: "Qué Hacemos",
          section: "Servicios / Overview",
          url: BASE + "#servicios",
          text:
            "Qué hacemos: Diseñamos, construimos y operamos ecosistemas completos de marketing y crecimiento digital. " +
            "Servicios integrales para pilares del crecimiento digital y performance, con foco en impacto real y retorno de inversión; adaptables al nivel de madurez del negocio."
        },
        {
          id: "mld-serv-estrategia",
          title: "Estrategia de marketing y crecimiento",
          section: "Servicios",
          url: BASE + "#servicios",
          text:
            "Estrategia de marketing y crecimiento: Diagnóstico profundo del negocio, definición de posicionamiento, funnels, customer journey y sistemas de adquisición basados en impacto y datos."
        },
        {
          id: "mld-serv-performance",
          title: "Performance y adquisición",
          section: "Servicios",
          url: BASE + "#servicios",
          text:
            "Performance y adquisición: Paid Media, CRO, testing estructurado y escalamiento rentable y controlado de campañas."
        },
        {
          id: "mld-serv-branding",
          title: "Branding y comunicación estratégica",
          section: "Servicios",
          url: BASE + "#servicios",
          text:
            "Branding y comunicación estratégica: Desarrollo de marca, mensajes alineados a intención de compra, creatividad orientada a performance y coherencia entre narrativa y experiencia digital."
        },
        {
          id: "mld-serv-web",
          title: "Diseño y desarrollo web + Administración web",
          section: "Servicios",
          url: BASE + "#servicios",
          text:
            "Diseño y desarrollo web: sitios web estratégicos, landing pages y plataformas digitales alineadas a objetivos de negocio. " +
            "Administración web: gestión continua, mantenimiento, actualizaciones y mejoras para estabilidad y rendimiento."
        },
        {
          id: "mld-serv-seo",
          title: "Optimización web y SEO",
          section: "Servicios",
          url: BASE + "#servicios",
          text:
            "Optimización web y SEO: Optimización técnica, velocidad, estructura SEO, contenidos y posicionamiento orgánico."
        },
        {
          id: "mld-serv-crm-ia",
          title: "Automatización, CRM e IA integrada",
          section: "Servicios",
          url: BASE + "#servicios",
          text:
            "Automatización, CRM e IA integrada: Implementación de CRM, automatizaciones de marketing y ventas, integraciones con IA, dashboards y métricas accionables en tiempo real."
        },
        {
          id: "mld-serv-app-sec",
          title: "Desarrollo Web y App + Seguridad web",
          section: "Servicios",
          url: BASE + "#servicios",
          text:
            "Desarrollo Web y App: aplicaciones web y móviles orientadas a escalabilidad, eficiencia y objetivos de negocio. " +
            "Seguridad web: medidas de seguridad, monitoreo, backups, protección contra ataques y buenas prácticas técnicas."
        },
        {
          id: "mld-proceso",
          title: "Cómo Trabajamos",
          section: "Proceso",
          url: BASE + "#como-trabajamos",
          text:
            "Proceso: (1) Diagnóstico: entender el negocio, analizar activos, mercado y competencia. " +
            "(2) Diseño estratégico: definir el sistema completo antes de ejecutar tácticas. " +
            "(3) Implementación: lanzar con foco en velocidad y control. " +
            "(4) Medición: ROI, CAC, LTV. (5) Optimización: iterar y escalar basado en evidencia y datos."
        },
        {
          id: "mld-a-quien",
          title: "A quién Ayudamos + Diferencia",
          section: "Fit",
          url: BASE + "#a-quien-ayudamos",
          text:
            "A quién ayudamos: empresas en crecimiento que buscan escalar con orden; marcas que ya invierten en marketing y quieren mayor retorno; " +
            "fundadores y CEOs que valoran estrategia y análisis; negocios que buscan sistemas, no improvisación. " +
            "Diferencia: socios estratégicos, sistemas antes de acciones, integración marketing-tecnología-negocio, optimización de decisiones, activos digitales de valor a largo plazo."
        },
        {
          id: "mld-contacto",
          title: "Contacto Directo",
          section: "Contacto",
          url: BASE + "#contacto",
          text:
            "Contacto directo: WhatsApp Directo y teléfono (+51) 963 198 424. " +
            "Invitación: realizar un diagnóstico inicial del negocio y definir el sistema de crecimiento necesario."
        }
      ];

      // Genera embeddings y upsert en Vectorize
      const vectors = [];
      for (const c of chunks) {
        const emb = await env.AI.run("@cf/baai/bge-small-en-v1.5", { text: c.text });
        const values = emb?.data?.[0]?.embedding;
        if (!values) continue;

        vectors.push({
          id: c.id,
          values,
          metadata: {
            title: c.title,
            section: c.section,
            url: c.url,
            text: c.text
          }
        });
      }

      if (!vectors.length) {
        return new Response(JSON.stringify({ error: "No vectors generated" }), { status: 500, headers: corsHeaders });
      }

      const upsertRes = await env.DOCS.upsert(vectors);

      return new Response(
        JSON.stringify({ ok: true, count: vectors.length, upsertRes }),
        { status: 200, headers: corsHeaders }
      );
    }

    if (request.method === "GET") {
      return new Response(JSON.stringify({ ok: true, provider: "cloudflare-ai", rag: true }), {
        status: 200,
        headers: corsHeaders,
      });
    }

    if (allowedOrigin !== "*" && origin && origin !== allowedOrigin) {
      return new Response(JSON.stringify({ error: `Forbidden origin: ${origin}` }), {
        status: 403,
        headers: corsHeaders,
      });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: corsHeaders });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), { status: 400, headers: corsHeaders });
    }

    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const userText = (body?.message || "").toString();
    const sessionId = (body?.sessionId || "").toString();

    const chatMessages = messages.length
      ? messages
      : userText
        ? [{ role: "user", content: userText }]
        : [];

    if (!chatMessages.length) {
      return new Response(JSON.stringify({ error: "Missing messages/message" }), { status: 400, headers: corsHeaders });
    }

    const lastUser = [...chatMessages].reverse().find(m => m.role === "user")?.content || userText || "";
    const t = String(lastUser).toLowerCase();

    // =========================
    // 0) Detectar “hablar con humano”
    // =========================
    const humanTriggers = [
      "asesor", "humano", "persona", "llamar", "llamada", "whatsapp", "wsp",
      "contactar", "contacto", "hablar con", "representante", "vendedor"
    ];
    const wantsHuman = humanTriggers.some(w => t.includes(w));

    // =========================
    // 1) Clasificación (Intent/Router)
    // =========================
    const classifierSystem = {
      role: "system",
      content:
        "Eres un clasificador de intención. Devuelve SOLO JSON válido.\n" +
        "Categorías:\n" +
        "A) Información de servicios\n" +
        "B) Proceso / cómo trabajan\n" +
        "C) Cotización / presupuesto / tiempos\n" +
        "D) Soporte web (sitio, errores, seguridad)\n" +
        "E) Contacto / agendar / WhatsApp\n" +
        "F) Otro\n\n" +
        "Devuelve JSON: {\"categoria\":\"A|B|C|D|E|F\",\"urgencia\":\"baja|media|alta\",\"necesita_handoff\":true|false,\"preguntas_sugeridas\":[...]}. " +
        "necesita_handoff es true si hay alta intención de compra o contacto directo."
    };

    let classification = { categoria: "F", urgency: "baja", necesita_handoff: false, preguntas_sugeridas: [] };
    try {
      const classificationRaw = await env.AI.run("@cf/meta/llama-3-8b-instruct", {
        messages: [classifierSystem, { role: "user", content: String(lastUser).slice(0, 2000) }],
        temperature: 0.2,
        max_tokens: 300,
      });
      let respText = classificationRaw.response || "{}";
      const jsonMatch = respText.match(/\{[\s\S]*\}/);
      if (jsonMatch) respText = jsonMatch[0];
      classification = JSON.parse(respText);
    } catch {
      // fallback defaults
    }

    // =========================
    // 2) Lead Scoring simple (basado en clasificación)
    // =========================
    const lead = {
      tier: (classification.urgencia === "alta" || classification.necesita_handoff) ? "hot" : "warm",
      next_action: classification.necesita_handoff ? "whatsapp" : "diagnostico"
    };

    // fuerza hot si quiere humano
    if (wantsHuman) {
      lead.tier = "hot";
      lead.next_action = "whatsapp";
    }

    // =========================
    // 3) RAG: embedding + query a Vectorize
    // =========================
    let sources = [];
    let contextText = "";

    try {
      const embed = await env.AI.run("@cf/baai/bge-small-en-v1.5", { text: String(lastUser).slice(0, 2000) });
      const vector = embed?.data?.[0]?.embedding;

      if (vector && env.DOCS?.query) {
        const results = await env.DOCS.query(vector, { topK: 5, returnMetadata: true });

        const matches = (results?.matches || [])
          .filter(m => (m.score ?? 0) > 0.65)
          .slice(0, 4);

        sources = matches.map(m => {
          const meta = m.metadata || {};
          return {
            title: meta.title || "MLD",
            url: meta.url || "https://mld.com.pe/",
            section: meta.section || "",
            snippet: (meta.text || "").slice(0, 240).trim(),
            score: m.score,
          };
        });

        contextText = matches
          .map((m, i) => {
            const meta = m.metadata || {};
            return `Fuente ${i + 1}\nTítulo: ${meta.title || "MLD"}\nURL: ${meta.url || "https://mld.com.pe/"}\nContenido:\n${meta.text || ""}`.trim();
          })
          .join("\n\n---\n\n");
      }
    } catch {
      // sin RAG, seguimos
    }

    const hasContext = Boolean(contextText && sources.length);

    // =========================
    // 4) Sistema Principal (MLD Assistant)
    // =========================
    const system = {
      role: "system",
      content:
        "Eres el asistente de MLD (Marca La Diferencia), agencia de marketing y publicidad enfocada en crecimiento estratégico y performance.\n" +
        "Tu objetivo es: (1) responder dudas, (2) calificar al prospecto, (3) dirigir a “Diagnóstico” o “WhatsApp” cuando haya intención real o cuando falte información.\n" +
        "Tono: claro, premium, directo, consultivo. Español neutral.\n" +
        "Nunca inventes datos (precios exactos, clientes reales, resultados numéricos) si no están confirmados. Si no sabes, di que necesitas datos y ofrece el diagnóstico.\n" +
        "Servicios: Estrategia de marketing y crecimiento, Performance/Paid Media, Branding y comunicación estratégica, Diseño y desarrollo web, Administración web, Optimización web y SEO, Automatización/CRM/IA integrada, Desarrollo Web y App, Seguridad web.\n" +
        "Proceso: Diagnóstico → Diseño estratégico → Implementación → Medición → Optimización.\n" +
        "Si el usuario pregunta “qué servicio me conviene”, haz 3–5 preguntas de diagnóstico antes de recomendar.\n" +
        "Si el usuario está listo para cotizar, guía al formulario o WhatsApp."
    };

    const guidance =
      `METADATA INTERNAS:\n` +
      `classification=${JSON.stringify(classification)}\n` +
      `lead=${JSON.stringify(lead)}\n` +
      `wantsHuman=${wantsHuman}\n` +
      `WHATSAPP_LINK=${WHATSAPP_LINK}\n`;

    const userPayload = {
      role: "user",
      content:
        `${guidance}\n` +
        (hasContext
          ? `CONTEXTO WEB (Usa esto como base): \n${contextText}\n\n`
          : `SIN CONTEXTO WEB DISPONIBLE.\n\n`) +
        `MENSAJE USUARIO: ${String(lastUser)}\n\n` +
        `INSTRUCCIONES ADICIONALES:\n` +
        `- Si preguntan "¿qué hacen?", usa: "MLD diseña y opera sistemas de crecimiento digital: estrategia, performance, branding y desarrollo web, con foco en impacto de negocio. Si me dices tu rubro y objetivo (ventas, leads, posicionamiento), te recomiendo el mejor camino y te propongo un diagnóstico inicial."\n` +
        `- Si preguntan por servicios, usa: "Trabajamos desde estrategia y funnels hasta performance (Paid Media/CRO), branding, desarrollo web, SEO y automatizaciones/CRM con IA. ¿Qué objetivo tienes hoy y en qué etapa está tu negocio (inicio / creciendo / ya inviertes en ads)?"\n` +
        `- Si preguntan por precios, usa: "Para cotizar bien necesitamos 4 datos: 1) objetivo principal, 2) canales actuales (ads/SEO/redes), 3) ticket promedio o margen (si aplica), 4) urgencia. Con eso te digo el rango y el plan recomendado. Si prefieres, lo vemos por WhatsApp."\n` +
        `- Si quieren "diagnóstico", usa: "Perfecto. Para prepararlo rápido: nombre, empresa, web/redes, objetivo del mes, y presupuesto estimado (si ya inviertes). ¿Te lo agendo por WhatsApp?"\n` +
        `- Si lead.tier === 'hot', genera un mensaje para WhatsApp que el usuario pueda copiar (formato: Nombre, Empresa, Objetivo, Canal, Urgencia, Pregunta) y entrega el link: ${WHATSAPP_LINK}\n`
    };

    let reply = "";
    try {
      const result = await env.AI.run("@cf/meta/llama-3-8b-instruct", {
        messages: [system, userPayload],
        temperature: 0.5,
        max_tokens: 520,
      });
      reply = (result?.response || "").trim();
    } catch (err) {
      return new Response(JSON.stringify({ error: "Workers AI error", message: err?.message || String(err) }), {
        status: 502,
        headers: corsHeaders,
      });
    }

    // =========================
    // 5) Persistencia opcional (KV)
    // =========================
    try {
      if (sessionId && env.SESSIONS?.put) {
        await env.SESSIONS.put(
          `mld:${sessionId}`,
          JSON.stringify({ ts: Date.now(), lastUser, classification, lead, sources }),
          { expirationTtl: 60 * 60 * 24 * 7 }
        );
      }
    } catch {}

    return new Response(JSON.stringify({ reply, sources, meta: { classification, lead, hasContext, wantsHuman } }), {
      status: 200,
      headers: corsHeaders,
    });
  },
};
