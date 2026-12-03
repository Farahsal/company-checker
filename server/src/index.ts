import express from "express";
import cors from "cors";
import { db } from "./db.js";

const app = express();

app.use(cors());
app.use(express.json());

// Test route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Checker server is running" });
});

// All rules, for the Brand & rules page
app.get("/api/rules", (req, res) => {
  const rows = db.prepare("SELECT * FROM rules ORDER BY id").all() as any[];

  // SQLite stores true/false as 1/0, so turn them back into true/false
  const rules = rows.map((r) => ({
    ...r,
    enabled: r.enabled === 1,
    custom: r.custom === 1,
  }));

  res.json(rules);
});

// Brand settings, for the Brand & rules page
app.get("/api/settings", (req, res) => {
  const rows = db.prepare("SELECT key, value FROM settings").all() as { key: string; value: string }[];

  // Turn the rows into one object: { companyName: "...", fonts: [...], ... }
  const settings: Record<string, unknown> = {};
  for (const row of rows) settings[row.key] = JSON.parse(row.value);

  res.json(settings);
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});