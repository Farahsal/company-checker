import fs from "node:fs/promises";
import JSZip from "jszip";
import { XMLParser } from "fast-xml-parser";

// One piece of text with its formatting
export type TextRun = {
  text: string;
  font?: string;
  sizePt?: number;
  color?: string;
  isFooter: boolean;
};

// Everything we need from one slide
export type Slide = {
  number: number;
  text: string;
  runs: TextRun[];
  imageCount: number;
  imagesWithoutAlt: number;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  trimValues: false,
  parseTagValue: false,
  isArray: (name) => ["p:sp", "p:pic", "a:p", "a:r"].includes(name),
});

// Find every value stored under `key`, however deep it is
function findAll(node: unknown, key: string, found: any[] = []): any[] {
  if (!node || typeof node !== "object") return found;
  for (const [k, v] of Object.entries(node)) {
    if (k === key) found.push(...(Array.isArray(v) ? v : [v]));
    if (typeof v === "object") findAll(v, key, found);
  }
  return found;
}

// The text can be plain text or { "#text": "..." }
function textOf(t: unknown): string {
  if (typeof t === "string") return t;
  if (t && typeof t === "object" && "#text" in t) return String((t as any)["#text"]);
  return "";
}

const slideNumber = (path: string) => Number(path.match(/slide(\d+)\.xml/)![1]);

export async function readPptx(filePath: string): Promise<Slide[]> {
  const zip = await JSZip.loadAsync(await fs.readFile(filePath));

  // Slide height, to know which text is at the bottom (the footer)
  const pres = parser.parse(await zip.file("ppt/presentation.xml")!.async("string"));
  const slideHeight = Number(pres["p:presentation"]?.["p:sldSz"]?.["@_cy"] ?? 6858000);

  // The theme's default font, for text that has no font of its own
  const themeXml = await zip.file("ppt/theme/theme1.xml")?.async("string");
  const theme = themeXml ? parser.parse(themeXml) : {};
  const defaultFont = theme["a:theme"]?.["a:themeElements"]?.["a:fontScheme"]?.["a:minorFont"]?.["a:latin"]?.["@_typeface"];

  // All slide files, in order
  const slideFiles = Object.keys(zip.files)
    .filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))
    .sort((a, b) => slideNumber(a) - slideNumber(b));

  const slides: Slide[] = [];

  for (const file of slideFiles) {
    const xml = parser.parse(await zip.file(file)!.async("string"));
    const runs: TextRun[] = [];
    const lines: string[] = [];

    // Every text box on the slide
    for (const shape of findAll(xml, "p:sp")) {
      const placeholder = shape["p:nvSpPr"]?.["p:nvPr"]?.["p:ph"]?.["@_type"];
      const y = Number(shape["p:spPr"]?.["a:xfrm"]?.["a:off"]?.["@_y"] ?? 0);
      const isFooter = ["ftr", "sldNum", "dt"].includes(placeholder) || y > slideHeight * 0.88;

      for (const paragraph of findAll(shape, "a:p")) {
        let line = "";
        for (const run of paragraph["a:r"] ?? []) {
          const text = textOf(run["a:t"]);
          if (!text) continue;

          const props = run["a:rPr"] ?? {};
          const size = Number(props["@_sz"]);
          const hex = props["a:solidFill"]?.["a:srgbClr"]?.["@_val"];

          runs.push({
            text,
            font: props["a:latin"]?.["@_typeface"] ?? defaultFont,
            sizePt: size ? size / 100 : undefined,
            color: hex ? `#${hex.toUpperCase()}` : undefined,
            isFooter,
          });
          line += text;
        }
        if (line.trim()) lines.push(line);
      }
    }

    // Pictures, and how many have no alt text
    const pictures = findAll(xml, "p:pic");
    const withoutAlt = pictures.filter((p) => {
      const alt = String(p["p:nvPicPr"]?.["p:cNvPr"]?.["@_descr"] ?? "").trim();
      // No alt text, or just a file name like "image3.png", counts as missing
      return alt === "" || /\.(png|jpe?g|gif|svg|emf|wmf)$/i.test(alt);
    }).length;
    
    slides.push({
      number: slideNumber(file),
      text: lines.join("\n"),
      runs,
      imageCount: pictures.length,
      imagesWithoutAlt: withoutAlt,
    });
  }

  return slides;
}