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
    const row = await env.DB
      .prepare(
        "SELECT id, version, weekly_plans_json, boards_json, assignments_json, planbook_pdf_archive_json, updated_at FROM portal_state WHERE id = ?1"
      )
      .bind("live_snapshot")
      .first();

    if (!row) {
      return jsonResponse({
        version: 0,
        weeklyPlans: {},
        boards: {},
        assignments: [],
        planbookPdfArchive: {},
        updatedAt: 0,
      });
    }

    return jsonResponse({
      version: Number(row.version || 0),
      weeklyPlans: JSON.parse(row.weekly_plans_json || "{}"),
      boards: JSON.parse(row.boards_json || "{}"),
      assignments: JSON.parse(row.assignments_json || "[]"),
      planbookPdfArchive: JSON.parse(row.planbook_pdf_archive_json || "{}"),
      updatedAt: Number(row.updated_at || 0),
    });
  } catch (err) {
    return jsonResponse({ error: "Failed to load portal state", details: String(err.message || err) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const now = Date.now();

    const current = await env.DB
      .prepare("SELECT version FROM portal_state WHERE id = ?1")
      .bind("live_snapshot")
      .first();

    const nextVersion = Number((current && current.version) || 0) + 1;
    const weeklyPlansJson = JSON.stringify(body.weeklyPlans || {});
    const boardsJson = JSON.stringify(body.boards || {});
    const assignmentsJson = JSON.stringify(body.assignments || []);
    const pdfArchiveJson = JSON.stringify(body.planbookPdfArchive || {});

    await env.DB
      .prepare(
        `INSERT INTO portal_state (id, version, weekly_plans_json, boards_json, assignments_json, planbook_pdf_archive_json, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
         ON CONFLICT(id) DO UPDATE SET
           version = excluded.version,
           weekly_plans_json = excluded.weekly_plans_json,
           boards_json = excluded.boards_json,
           assignments_json = excluded.assignments_json,
           planbook_pdf_archive_json = excluded.planbook_pdf_archive_json,
           updated_at = excluded.updated_at`
      )
      .bind("live_snapshot", nextVersion, weeklyPlansJson, boardsJson, assignmentsJson, pdfArchiveJson, now)
      .run();

    return jsonResponse({ ok: true, version: nextVersion, updatedAt: now });
  } catch (err) {
    return jsonResponse({ error: "Failed to save portal state", details: String(err.message || err) }, 500);
  }
}
