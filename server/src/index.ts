import express, { type NextFunction, type Request, type Response } from "express";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import cors from "cors";
import { db, getSettings } from "./db.js";
import { readPptx } from "./readers/pptx.js";
import { runRules } from "./rules/index.js";
import { checkScan } from "./check.js";

const app = express();

app.use(cors());
app.use(express.json());
// ---------- File uploads ----------
const UPLOAD_DIR = path.resolve("uploads"); // the server/uploads folder
fs.mkdirSync(UPLOAD_DIR, { recursive: true }); // create it if missing

const upload = multer({
  dest: UPLOAD_DIR,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === ".pptx" || ext === ".pdf") cb(null, true);
    else cb(new Error("WRONG_TYPE"));
  },
});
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
    res.json(getSettings());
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
  // Upload a file and create a scan
app.post("/api/scans", upload.single("file"), async (req, res) => {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: "Please choose a file." });
      return;
    }
  
    const ext = path.extname(file.originalname).toLowerCase(); // ".pptx" or ".pdf"
    const fileType = ext.slice(1);                              // "pptx" or "pdf"
    // Keep names like "Präsentation.pptx" correct
    const fileName = Buffer.from(file.originalname, "latin1").toString("utf8");
  
    // Add a row to the scans table
    const result = db
      .prepare("INSERT INTO scans (file_name, file_type) VALUES (?, ?)")
      .run(fileName, fileType);
    const id = Number(result.lastInsertRowid);
  
    // Rename the uploaded file to scan-<id>.pptx so we can find it later
    const finalPath = path.join(UPLOAD_DIR, `scan-${id}${ext}`);
  fs.renameSync(file.path, finalPath);

  // Check PowerPoints straight away (PDFs come later)
  if (fileType === "pptx") {
    await checkScan(id, finalPath);
  }
  
    res.status(201).json({ id });
  });
  
// List all checks, newest first, with how many issues each one has
app.get("/api/scans", (req, res) => {
  const scans = db
    .prepare(
      `SELECT scans.*,
         (SELECT COUNT(*) FROM issues WHERE issues.scan_id = scans.id AND issues.severity = 'must') AS must_count,
         (SELECT COUNT(*) FROM issues WHERE issues.scan_id = scans.id) AS issue_count
       FROM scans
       ORDER BY id DESC`,
    )
    .all();
  res.json(scans);
});
// The rules that fail most often, and in how many files
app.get("/api/stats/mistakes", (req, res) => {
  const mistakes = db
    .prepare(
      `SELECT rule_id,
              title AS label,
              COUNT(DISTINCT scan_id) AS files,
              MAX(tip) AS tip
       FROM issues
       GROUP BY rule_id
       ORDER BY files DESC, label
       LIMIT 4`,
    )
    .all();
  res.json(mistakes);
});
  // Show what the reader found in an uploaded file (for testing)
app.get("/api/scans/:id/content", async (req, res) => {
    const scan = db.prepare("SELECT * FROM scans WHERE id = ?").get(req.params.id) as any;
    if (!scan) {
      res.status(404).json({ error: "No check with this id" });
      return;
    }
    if (scan.file_type !== "pptx") {
      res.json({ message: "Reading PDFs comes later" });
      return;
    }
  
    const filePath = path.join(UPLOAD_DIR, `scan-${scan.id}.pptx`);
    const slides = await readPptx(filePath);
    res.json(slides);
  });
// Check a file again and save the results (handy for files uploaded earlier)
app.get("/api/scans/:id/check", async (req, res) => {
  const scan = db.prepare("SELECT * FROM scans WHERE id = ?").get(req.params.id) as any;
  if (!scan) {
    res.status(404).json({ error: "No check with this id" });
    return;
  }
  if (scan.file_type !== "pptx") {
    res.json({ message: "Checking PDFs comes later" });
    return;
  }

  const filePath = path.join(UPLOAD_DIR, `scan-${scan.id}.pptx`);
  const result = await checkScan(scan.id, filePath);
  res.json(result);
});
// One scan with all its issues (for the Results page)
app.get("/api/scans/:id", (req, res) => {
  const scan = db.prepare("SELECT * FROM scans WHERE id = ?").get(req.params.id) as any;
  if (!scan) {
    res.status(404).json({ error: "No check with this id" });
    return;
  }

  const issues = db
    .prepare(`
      SELECT * FROM issues WHERE scan_id = ?
      ORDER BY CASE severity WHEN 'must' THEN 0 WHEN 'should' THEN 1 ELSE 2 END, id
    `)
    .all(scan.id);

  res.json({ ...scan, issues });
});

// Mark one issue as fixed (or not fixed)
app.patch("/api/issues/:id", (req, res) => {
  const fixed = req.body.fixed ? 1 : 0; // SQLite stores true/false as 1/0
  const result = db.prepare("UPDATE issues SET fixed = ? WHERE id = ?").run(fixed, req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: "No issue with this id" });
    return;
  }
  res.json({ ok: true });
});

// Delete a check: its row, its issues, and its uploaded file
app.delete("/api/scans/:id", (req, res) => {
  const scan = db.prepare("SELECT * FROM scans WHERE id = ?").get(req.params.id) as
    | { id: number; file_type: string }
    | undefined;
  if (!scan) {
    res.status(404).json({ error: "No check with this id" });
    return;
  }
  db.prepare("DELETE FROM scans WHERE id = ?").run(scan.id); // its issues are deleted too (cascade)
  fs.rmSync(path.join(UPLOAD_DIR, `scan-${scan.id}.${scan.file_type}`), { force: true }); // delete the file
  res.json({ ok: true });
});
  // Friendly error messages (must be AFTER all the routes)
  app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      res.status(413).json({ error: "This file is over 25 MB. Please choose a smaller file." });
      return;
    }
    if (err.message === "WRONG_TYPE") {
      res.status(400).json({ error: "Only .pptx and .pdf files can be checked." });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Something went wrong on the server." });
  });
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});