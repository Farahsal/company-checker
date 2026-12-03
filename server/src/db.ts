import Database from "better-sqlite3";

// Opens checker.db, or creates it the first time
export const db = new Database("checker.db");
db.pragma("foreign_keys = ON"); // make links between tables (scan → issues) strict

// ---------- Create the tables (only if they don't exist yet) ----------
db.exec(`
  CREATE TABLE IF NOT EXISTS rules (
    id          TEXT PRIMARY KEY,          -- e.g. "BR-01"
    category    TEXT NOT NULL,             -- Branding / Content / Legal / Layout
    name        TEXT NOT NULL,
    description TEXT NOT NULL,
    severity    TEXT NOT NULL,             -- must / should / nice
    enabled     INTEGER NOT NULL DEFAULT 1, -- 1 = on, 0 = off
    custom      INTEGER NOT NULL DEFAULT 0, -- 1 = added by the user
    check_json  TEXT                        -- what a custom rule looks for
  );

  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,                -- e.g. "companyName"
    value TEXT NOT NULL                    -- stored as JSON text
  );

  CREATE TABLE IF NOT EXISTS scans (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    file_name  TEXT NOT NULL,
    file_type  TEXT NOT NULL,              -- pptx / pdf
    status     TEXT NOT NULL DEFAULT 'processing', -- processing / done / failed
    score      INTEGER,
    passed     INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS issues (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    scan_id   INTEGER NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
    rule_id   TEXT NOT NULL,
    title     TEXT NOT NULL,
    severity  TEXT NOT NULL,
    location  TEXT NOT NULL,
    found     TEXT,
    expected  TEXT,
    tip       TEXT,
    fixed     INTEGER NOT NULL DEFAULT 0
  );
`);

// ---------- Starting data (only added if the table is empty) ----------
const ruleCount = db.prepare("SELECT COUNT(*) AS n FROM rules").get() as { n: number };

if (ruleCount.n === 0) {
  const insert = db.prepare(
    "INSERT INTO rules (id, category, name, description, severity, enabled) VALUES (?, ?, ?, ?, ?, ?)"
  );

  const defaultRules = [
    ["BR-01", "Branding", "Only use approved fonts", "Flags any font not on your list", "must", 1],
    ["BR-02", "Branding", "Only use brand colors", "Text colors must match your brand colors", "should", 1],
    ["BR-03", "Branding", "Logo on the first slide", "The first slide must show your logo", "must", 1],
    ["BR-04", "Branding", "Company name spelled correctly", "Exact spelling and casing", "must", 1],
    ["BR-05", "Branding", "Use the company slide master", "PowerPoint only", "should", 0],
    ["CL-01", "Content", "Title on the first slide", "The first slide needs a clear title", "must", 1],
    ["CL-02", "Content", "Agenda in longer decks", "Decks over 8 slides need an agenda", "should", 1],
    ["CL-03", "Content", "Closing or contact slide", "End with a thank-you or contact", "nice", 1],
    ["CL-04", "Content", "No forbidden words", "Words your company doesn't use", "should", 1],
    ["CL-05", "Content", "No placeholder text", "Lorem ipsum, Click to add, TBD, XXX", "must", 1],
    ["CL-06", "Content", "No common typos", "Frequently misspelled words", "nice", 1],
    ["LC-01", "Legal", "Confidential footer", "Footer text on every slide", "must", 1],
    ["LC-02", "Legal", "Copyright with current year", "© 2026 and your company name", "should", 1],
    ["LC-03", "Legal", "Date and version on title slide", "e.g. v1.0 · 12 March 2026", "should", 1],
    ["LC-04", "Legal", "No personal data", "No emails, phone numbers or IBANs", "should", 1],
    ["LA-01", "Layout", "Text big enough to read", "Body text 18 pt or larger", "should", 1],
    ["LA-02", "Layout", "Not too many words", "80 words per slide at most", "should", 1],
    ["LA-03", "Layout", "Images have alt text", "PowerPoint only", "should", 1],
    ["LA-04", "Layout", "Slide numbers", "Every slide shows a number", "nice", 1],
    ["LA-05", "Layout", "Readable contrast", "Text color vs background", "should", 1],
  ];

  for (const rule of defaultRules) insert.run(...rule);
  console.log("Added the 20 default rules to the database");
}

const settingsCount = db.prepare("SELECT COUNT(*) AS n FROM settings").get() as { n: number };

if (settingsCount.n === 0) {
  const insert = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
  insert.run("companyName", JSON.stringify("Northwind Studio"));
  insert.run("footerText", JSON.stringify("Confidential"));
  insert.run("fonts", JSON.stringify(["Inter", "Arial"]));
  insert.run(
    "colors",
    JSON.stringify([
      { name: "Navy", hex: "#1E3A8A" },
      { name: "Orange", hex: "#F97316" },
      { name: "Ink", hex: "#111827" },
      { name: "White", hex: "#FFFFFF" },
    ])
  );
  console.log("Added the default brand settings to the database");
}
// ---------- Helpers ----------

// The brand settings as one object: { companyName, footerText, fonts, colors }
export type BrandSettings = {
    companyName: string;
    footerText: string;
    fonts: string[];
    colors: { name: string; hex: string }[];
  };
  
  export function getSettings(): BrandSettings {
    const rows = db.prepare("SELECT key, value FROM settings").all() as { key: string; value: string }[];
    const settings: Record<string, unknown> = {};
    for (const row of rows) settings[row.key] = JSON.parse(row.value);
    return settings as BrandSettings;
  }