function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequestPost({ request, env }) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kind = String(formData.get("kind") || "upload").trim();

    if (!file || typeof file.arrayBuffer !== "function") {
      return jsonResponse({ error: "Missing uploaded file." }, 400);
    }

    const now = Date.now();
    const safeName = String(file.name || "file").replace(/[^a-zA-Z0-9._-]/g, "_");
    const r2Key = `${kind}/${now}_${safeName}`;
    const buffer = await file.arrayBuffer();

    await env.UPLOADS.put(r2Key, buffer, {
      httpMetadata: {
        contentType: file.type || "application/octet-stream",
      },
    });

    const uploadId = `up_${now}_${Math.random().toString(36).slice(2, 8)}`;
    await env.DB
      .prepare(
        "INSERT INTO uploaded_files (id, file_name, file_type, r2_key, uploaded_at) VALUES (?1, ?2, ?3, ?4, ?5)"
      )
      .bind(uploadId, file.name || safeName, file.type || "application/octet-stream", r2Key, now)
      .run();

    return jsonResponse({
      ok: true,
      id: uploadId,
      fileName: file.name || safeName,
      r2Key,
      uploadedAt: now,
    });
  } catch (err) {
    return jsonResponse({ error: "Failed to upload file to R2", details: String(err.message || err) }, 500);
  }
}
