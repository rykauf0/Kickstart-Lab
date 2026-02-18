const { Pool } = require("pg");

let tableReady = false;
let pool;

function getConnectionString() {
  return (
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.DATABASE_URL ||
    ""
  );
}

function getPool() {
  if (pool) return pool;

  const rawConnectionString = getConnectionString();
  if (!rawConnectionString) {
    throw new Error("Missing database connection string (POSTGRES_URL).");
  }

  let normalizedConnectionString = rawConnectionString;
  try {
    const url = new URL(rawConnectionString);
    url.searchParams.delete("sslmode");
    url.searchParams.delete("ssl");
    normalizedConnectionString = url.toString();
  } catch (_error) {
    normalizedConnectionString = rawConnectionString;
  }

  pool = new Pool({
    connectionString: normalizedConnectionString,
    ssl: { rejectUnauthorized: false }
  });

  return pool;
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body.length > 0) {
    try {
      return JSON.parse(req.body);
    } catch (_error) {
      return {};
    }
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch (_error) {
    return {};
  }
}

async function ensureTable() {
  if (tableReady) return;
  const client = await getPool().connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS submissions (
        id BIGSERIAL PRIMARY KEY,
        tool TEXT NOT NULL,
        use_case TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    tableReady = true;
  } finally {
    client.release();
  }
}

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    const providedKey = req.headers["x-admin-key"];
    const expectedKey = process.env.ADMIN_KEY;
    if (!expectedKey) {
      return res.status(500).json({ error: "ADMIN_KEY is not configured." });
    }
    if (!providedKey || providedKey !== expectedKey) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      await ensureTable();
      const result = await getPool().query(
        `SELECT id, tool, use_case, created_at
         FROM submissions
         ORDER BY created_at DESC
         LIMIT 300`
      );
      return res.status(200).json({ ok: true, rows: result.rows });
    } catch (error) {
      return res.status(500).json({
        error: "Failed to load submissions.",
        details: String(error && error.message ? error.message : error)
      });
    }
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = await parseJsonBody(req);
    await ensureTable();

    const rawDemo = typeof body?.demoRequest === "string"
      ? body.demoRequest
      : (typeof body?.tool === "string" ? body.tool : "");
    const demoRequest = rawDemo.trim();

    if (!demoRequest) {
      return res.status(400).json({ error: "demoRequest is required." });
    }

    if (demoRequest.length > 600) {
      return res.status(400).json({ error: "Input exceeds allowed length." });
    }

    const result = await getPool().query(
      "INSERT INTO submissions (tool, use_case) VALUES ($1, $2) RETURNING id",
      [demoRequest, ""]
    );

    return res.status(201).json({ ok: true, id: result.rows[0].id });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to save submission.",
      details: String(error && error.message ? error.message : error)
    });
  }
};
