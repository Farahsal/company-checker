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
    id: r.id,
    category: r.category,
    name: r.name,
    description: r.description,
    severity: r.severity,
    enabled: r.enabled === 1,
    custom: r.custom === 1,
    check: r.check_json ? JSON.parse(r.check_json) : undefined,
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
// Save all rules (the page sends the whole list)
app.put("/api/rules", (req, res) => {
    const rules = req.body as any[];
  
    if (!Array.isArray(rules)) {
      res.status(400).json({ error: "Expected a list of rules" });
      return;
    }
  
    const insert = db.prepare(`
      INSERT INTO rules (id, category, name, description, severity, enabled, custom, check_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
  
    // A transaction: either everything is saved, or nothing is
    const saveAll = db.transaction(() => {
      db.prepare("DELETE FROM rules").run();
      for (const r of rules) {
        insert.run(
          r.id,
          r.category,
          r.name,
          r.description,
          r.severity,
          r.enabled ? 1 : 0,
          r.custom ? 1 : 0,
          r.check ? JSON.stringify(r.check) : null
        );
      }
    });
  
    saveAll();
    res.json({ ok: true });
  });
  
  // Save brand settings
  app.put("/api/settings", (req, res) => {
    const settings = req.body as Record<string, unknown>;
  
    const upsert = db.prepare(`
      INSERT INTO settings (key, value) VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `);
  
    for (const [key, value] of Object.entries(settings)) {
      upsert.run(key, JSON.stringify(value));
    }
  
    res.json({ ok: true });
  });
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});