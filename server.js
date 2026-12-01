import express from "express";
import Anthropic from "@anthropic-ai/sdk";
import pg from "pg";

const app = express();
app.use(express.json({ limit: "1mb" }));

const port = process.env.PORT || 10000;
const pool = process.env.DATABASE_URL
  ? new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes("localhost")
        ? false
        : { rejectUnauthorized: false }
    })
  : null;

app.get("/", (_req, res) => {
  res.json({
    name: "HORIZON AI",
    status: "online",
    message: "Humanity's future research system"
  });
});

app.get("/health", async (_req, res) => {
  const result = { status: "ok", database: "not_configured", ai: "not_configured" };
  try {
    if (pool) {
      await pool.query("SELECT 1");
      result.database = "connected";
    }
    if (process.env.ANTHROPIC_API_KEY) result.ai = "configured";
    res.json(result);
  } catch (error) {
    res.status(503).json({ ...result, status: "degraded", error: "Database connection failed" });
  }
});

app.post("/api/research", async (req, res) => {
  const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";
  if (!question) return res.status(400).json({ error: "Please provide a research question." });
  if (question.length > 12000) return res.status(400).json({ error: "Question is too long." });
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: "AI provider is not configured yet." });
  }

  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const message = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-latest",
      max_tokens: 1200,
      system: "You are HORIZON AI, a rigorous research assistant studying humanity's future across science, technology, health, environment, economics, society, and space. Distinguish established evidence from uncertainty. Never invent sources or data. If current evidence is needed but unavailable, say so clearly.",
      messages: [{ role: "user", content: question }]
    });
    const answer = message.content
      .filter((item) => item.type === "text")
      .map((item) => item.text)
      .join("\n");
    res.json({ answer, model: message.model });
  } catch (error) {
    console.error("Research request failed:", error?.message || error);
    res.status(502).json({ error: "The AI research request failed. Check the server logs." });
  }
});

app.listen(port, "0.0.0.0", () => {
  console.log(`HORIZON AI listening on port ${port}`);
});
