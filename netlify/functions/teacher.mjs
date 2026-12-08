// 老師後台：驗證密碼後，透過 Netlify API 讀取 review 表單的送出資料。
// 需要在 Netlify 設定兩個環境變數：TEACHER_PASSWORD、NETLIFY_API_TOKEN
const API = "https://api.netlify.com/api/v1";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export default async (req, context) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const env = (k) => (globalThis.Netlify?.env?.get(k)) ?? process.env[k];
  const pass = env("TEACHER_PASSWORD");
  const token = env("NETLIFY_API_TOKEN");
  const siteId = context?.site?.id || env("SITE_ID");
  if (!pass || !token || !siteId) return json({ error: "config" }, 500);

  let body = {};
  try { body = await req.json(); } catch {}
  if (typeof body.password !== "string" || body.password !== pass) {
    await new Promise((r) => setTimeout(r, 800));
    return json({ error: "password" }, 401);
  }

  const auth = { headers: { Authorization: `Bearer ${token}` } };
  try {
    const fr = await fetch(`${API}/sites/${siteId}/forms`, auth);
    if (!fr.ok) return json({ error: "api", status: fr.status }, 502);
    const form = (await fr.json()).find((f) => f.name === "review");
    if (!form) return json({ submissions: [] });

    if (body.action === "delete" && typeof body.id === "string" && /^[a-f0-9]+$/i.test(body.id)) {
      const dr = await fetch(`${API}/submissions/${body.id}`, { method: "DELETE", ...auth });
      if (!dr.ok) return json({ error: "delete", status: dr.status }, 502);
    }

    const all = [];
    for (let page = 1; page <= 10; page++) {
      const r = await fetch(`${API}/forms/${form.id}/submissions?per_page=100&page=${page}`, auth);
      if (!r.ok) return json({ error: "api", status: r.status }, 502);
      const rows = await r.json();
      all.push(...rows.map((s) => ({ id: s.id, created_at: s.created_at, data: s.data || {} })));
      if (rows.length < 100) break;
    }
    return json({ submissions: all });
  } catch (e) {
    return json({ error: "network" }, 502);
  }
};

export const config = { path: "/api/teacher" };
