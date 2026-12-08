function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

const DEFAULT_HEADERS = [
  "Grade Level",
  "Last Name",
  "First Name",
  "Student ID#",
  "PMA",
  "W1",
  "W2",
  "W3",
  "W4",
  "W5",
  "W6",
  "W7",
  "W8",
  "W9",
  "W10",
  "W11",
  "W12",
  "W13",
  "W14",
  "W15",
];

export async function onRequestGet({ env }) {
  try {
    const meta = await env.DB
      .prepare("SELECT headers_json FROM data_wall_meta WHERE id = ?1")
      .bind("default_sheet")
      .first();

    const headers = meta && meta.headers_json ? JSON.parse(meta.headers_json) : DEFAULT_HEADERS;
    const { results } = await env.DB
      .prepare("SELECT id, grade_level, last_name, first_name, student_id, pma, scores_json FROM data_wall_records ORDER BY last_name ASC, first_name ASC")
      .all();

    const rows = (results || []).map((rec) => {
      const extraCols = JSON.parse(rec.scores_json || "[]");
      return [
        rec.grade_level || "",
        rec.last_name || "",
        rec.first_name || "",
        rec.student_id || "",
        rec.pma || "",
        ...headers.slice(5).map((_, i) => extraCols[i] || ""),
      ];
    });

    return jsonResponse({ headers, rows });
  } catch (err) {
    return jsonResponse({ error: "Failed to load Data Wall records", details: String(err.message || err) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const now = Date.now();
    const headers = Array.isArray(body.headers) && body.headers.length > 0 ? body.headers : DEFAULT_HEADERS;
    const rows = Array.isArray(body.rows) ? body.rows : [];

    const statements = [
      env.DB
        .prepare(
          `INSERT INTO data_wall_meta (id, headers_json, updated_at)
           VALUES (?1, ?2, ?3)
           ON CONFLICT(id) DO UPDATE SET
             headers_json = excluded.headers_json,
             updated_at = excluded.updated_at`
        )
        .bind("default_sheet", JSON.stringify(headers), now),
      env.DB.prepare("DELETE FROM data_wall_records"),
    ];

    rows.forEach((row, index) => {
      const gradeLevel = String(row[0] || "").trim();
      const lastName = String(row[1] || "").trim();
      const firstName = String(row[2] || "").trim();
      const studentId = String(row[3] || "").trim();
      const pma = String(row[4] || "").trim();
      const extraScores = headers.slice(5).map((_, idx) => String(row[idx + 5] || "").trim());
      const recordId = `dw_${index}_${studentId || lastName || "row"}`;

      statements.push(
        env.DB
          .prepare(
            `INSERT INTO data_wall_records (id, grade_level, last_name, first_name, student_id, pma, scores_json, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
          )
          .bind(recordId, gradeLevel, lastName, firstName, studentId, pma, JSON.stringify(extraScores), now)
      );
    });

    await env.DB.batch(statements);
    return jsonResponse({ ok: true, count: rows.length, updatedAt: now });
  } catch (err) {
    return jsonResponse({ error: "Failed to save Data Wall records", details: String(err.message || err) }, 500);
  }
}
