const corsHeaders = {
  "Access-Control-Allow-Origin": "https://jemzupe69.github.io",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders });
}

function todayInPoland() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Warsaw",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

async function readStats(env, date) {
  const [visits, downloads] = await Promise.all([
    env.STATS.get(`visits:${date}`),
    env.STATS.get(`downloads:${date}`)
  ]);
  return {
    visitsToday: Number(visits || 0),
    downloadsToday: Number(downloads || 0),
    date
  };
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.headers.get("Origin") !== "https://jemzupe69.github.io") {
      return json({ error: "Origin not allowed" }, 403);
    }

    const date = todayInPoland();

    if (request.method === "GET") {
      return json(await readStats(env, date));
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid JSON" }, 400);
    }

    const event = body?.event;
    if (event !== "visit" && event !== "download") {
      return json({ error: "Unknown event" }, 400);
    }

    const key = `${event === "visit" ? "visits" : "downloads"}:${date}`;
    const current = Number(await env.STATS.get(key) || 0);
    await env.STATS.put(key, String(current + 1), { expirationTtl: 60 * 60 * 24 * 45 });

    return json(await readStats(env, date));
  }
};
