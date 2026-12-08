function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB
      .prepare("SELECT id, title, grade_level, description, code, updated_at FROM science_games ORDER BY updated_at DESC")
      .all();

    const games = (results || []).map((r) => ({
      id: r.id,
      title: r.title,
      gradeLevel: r.grade_level,
      description: r.description,
      code: r.code,
      updatedAt: r.updated_at,
    }));

    return jsonResponse({ games });
  } catch (err) {
    return jsonResponse({ error: "Failed to fetch games", details: String(err.message || err) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const now = Date.now();
    const id = String(body.id || `game_${now}`);
    const title = String(body.title || "").trim();
    const gradeLevel = String(body.gradeLevel || "All Grades").trim();
    const description = String(body.description || "").trim();
    const code = String(body.code || "");

    if (!title || !code.trim()) {
      return jsonResponse({ error: "Title and game code are required." }, 400);
    }

    await env.DB
      .prepare(
        `INSERT INTO science_games (id, title, grade_level, description, code, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)
         ON CONFLICT(id) DO UPDATE SET
           title = excluded.title,
           grade_level = excluded.grade_level,
           description = excluded.description,
           code = excluded.code,
           updated_at = excluded.updated_at`
      )
      .bind(id, title, gradeLevel, description, code, now)
      .run();

    return jsonResponse({ ok: true, id, updatedAt: now });
  } catch (err) {
    return jsonResponse({ error: "Failed to save game", details: String(err.message || err) }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return jsonResponse({ error: "Missing game id." }, 400);
    }

    await env.DB.prepare("DELETE FROM science_games WHERE id = ?1").bind(id).run();
    return jsonResponse({ ok: true, id });
  } catch (err) {
    return jsonResponse({ error: "Failed to delete game", details: String(err.message || err) }, 500);
  }
}
