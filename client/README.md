# Company Checker

A web app that checks PowerPoint (.pptx) and PDF files against your company's brand and content rules, and tells you exactly what to fix before you share them.

Upload a file and in a few seconds you get a score out of 100, a pass or fail result, and a list of problems, each with where it is, what was found and how to fix it.


---

## Features

- **Upload** a `.pptx` or `.pdf` file (up to 25 MB) by dragging it in or choosing it
- **Automatic checking** against brand, content, legal and layout rules
- **Score and result:** a score out of 100, plus Passed or Needs fixes
- **Clear issues:** each problem shows the slide, what was found, what to use instead, and a "How to fix" tip
- **Mark as fixed:** tick issues off as you fix them (saved)
- **History:** every check you've done, with filters and search
- **Dashboard:** pass rate, average score, files that need attention, and your most common mistakes
- **Brand & rules settings:** company name, footer text, approved fonts and brand colors; turn rules on or off and set their level
- **Custom rules:** add your own text rules, such as "gmail.com must not appear" or "every slide must say Confidential"
- **Delete** checks you no longer need

---

## The rules

| ID | Rule | What it checks | PowerPoint | PDF |
|---|---|---|:---:|:---:|
| BR-01 | Approved fonts | Every font is on your list | ✅ | — |
| BR-02 | Brand colors | Text colors match your brand palette | ✅ | — |
| BR-04 | Company name | The company name is spelled and capitalised exactly right | ✅ | ✅ |
| CL-05 | Placeholder text | No "Click to add text", "Lorem ipsum", "TBD"… | ✅ | ✅ |
| CL-06 | Common typos | Catches frequent misspellings ("teh", "recieve"…) | ✅ | ✅ |
| LA-02 | Too many words | No slide has more than 80 words | ✅ | ✅ |
| LC-01 | Confidential footer | Every slide has the confidential footer | ✅ | ✅ |
| Custom | Your own rules | Text must / must not appear, or must be on every slide | ✅ | ✅ |

Fonts and colors aren't checked in PDFs, because PDFs don't store them in an easy-to-read way.

The other rules on the Brand & rules page are marked **Coming soon**.

### Scoring

- Every file starts at **100**
- **−10** for each *Must fix* issue
- **−3** for each *Should fix* issue
- *Nice to have* issues don't change the score
- A file **passes** with a score of **80 or more** and **no Must fix issues**

---

## Tech stack

**Frontend** (`client/`)

- [React](https://react.dev) + [TypeScript](https://www.typescriptlang.org), built with [Vite](https://vite.dev)
- [Tailwind CSS](https://tailwindcss.com) v4 for styling, with named brand colors
- [React Router](https://reactrouter.com) for pages
- [Lucide](https://lucide.dev) icons

**Backend** (`server/`)

- [Express](https://expressjs.com) + TypeScript (run with `tsx`)
- [SQLite](https://www.sqlite.org) through `better-sqlite3`, saved as a single `checker.db` file
- `multer` for file uploads
- `jszip` + `fast-xml-parser` to read PowerPoint files (a `.pptx` is a zip of XML files)
- `pdfjs-dist` (Mozilla's PDF.js) to read PDF files

---

## Getting started

### What you need

- [Node.js](https://nodejs.org) version 20 or newer
- npm (comes with Node.js)

### 1. Install

```bash
git clone https://github.com/YOUR-USERNAME/company-checker.git
cd company-checker

cd server && npm install
cd ../client && npm install
```

### 2. Run

The app has two parts, so use **two terminals**.

**Terminal 1: the server**

```bash
cd server
npm run dev
```

It runs on http://localhost:3001. On the first start it creates the database and fills in the default rules and brand settings.

**Terminal 2: the website**

```bash
cd client
npm run dev
```

### 3. Open

Go to **http://localhost:5173** in your browser.

To try it out, set your company details on the **Brand & rules** page, then upload a file.

---

## Project structure

```
company-checker/
├── client/                    # The website (React)
│   └── src/
│       ├── pages/             # Home, Upload, Results, History, Settings
│       ├── components/        # Reusable parts (ScoreRing, IssueCard, RuleGroup…)
│       ├── lib/
│       │   ├── api.ts         # All calls to the server
│       │   ├── checks.ts      # Turns server data into list rows (shared by Home and History)
│       │   ├── files.ts       # File type and size check (shared by Home and Upload)
│       │   └── rules.ts       # Which rules are built so far
│       ├── types.ts           # Shared data types
│       └── index.css          # Tailwind and brand colors
│
└── server/                    # The API (Express)
    └── src/
        ├── index.ts           # All API routes
        ├── db.ts              # Database tables and default data
        ├── check.ts           # Read file → run rules → score → save
        ├── readers/
        │   ├── pptx.ts        # Reads text, fonts, colors and footers from PowerPoint
        │   └── pdf.ts         # Reads text and footers from PDF
        └── rules/
            ├── index.ts       # The built-in rules
            └── custom.ts      # Runs the rules you add yourself
```

---

## How it works

1. You upload a file. The server saves it and adds a row to the `scans` table.
2. The **reader** (PowerPoint or PDF) turns the file into a list of slides: the text, plus the font, size, color and footer of each piece of text. A PDF page is treated as a slide, so every rule works on both file types.
3. Each **rule** is a small function that looks at the slides and reports any problem it finds.
4. Problems from rules that are turned off are dropped. The rest are scored and saved in the `issues` table.
5. The website shows the results.

---

## API

| Method | Route | What it does |
|---|---|---|
| GET | `/api/health` | Checks that the server is running |
| GET | `/api/rules` | All rules |
| PUT | `/api/rules` | Saves all rules |
| GET | `/api/settings` | Brand settings |
| PUT | `/api/settings` | Saves brand settings |
| POST | `/api/scans` | Uploads and checks a file |
| GET | `/api/scans` | All checks, newest first, with issue counts |
| GET | `/api/scans/:id` | One check with all its issues |
| GET | `/api/scans/:id/check` | Checks a saved file again |
| DELETE | `/api/scans/:id` | Deletes a check, its issues and its file |
| PATCH | `/api/issues/:id` | Marks an issue as fixed or not fixed |
| GET | `/api/stats/mistakes` | The rules that fail most often |

---

## Adding a new rule

1. Write a function in `server/src/rules/index.ts` that takes the slides and returns a `Finding` (or `null` if everything is fine).
2. Add it to the list in `runRules()`.
3. Add its ID to `BUILT_RULES` in `client/src/lib/rules.ts`, so it's no longer shown as "Coming soon".

---

## Known limits

- Fonts and colors are only checked in PowerPoint files, not PDFs.
- Scanned PDFs (photos of pages) have no text, so they can't be checked.
- Some rules on the Brand & rules page are still **Coming soon**: text size, logo, slide numbers, copyright year, alt text and more.
- Single user, made to run locally.

---

## Ideas for later

- Download the results as a report
- Build the "Coming soon" rules
- Check fonts and colors in PDFs
- AI-written tips and a tone check

---

Built by Farah Salama for a mentorship program.