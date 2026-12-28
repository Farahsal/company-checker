import fs from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { Slide, TextRun } from "./pptx.js";

// Read a PDF and turn every PAGE into the same shape as a slide,
// so all the rules work on PDFs too
export async function readPdf(filePath: string): Promise<Slide[]> {
  const data = new Uint8Array(await fs.readFile(filePath));
  const loadingTask = getDocument({ data, verbosity: 0 }); // verbosity 0 = no warnings in the terminal
  const pdf = await loadingTask.promise;

  const slides: Slide[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const pageHeight = page.getViewport({ scale: 1 }).height;
    const content = await page.getTextContent(); // every piece of text, with its position

    const runs: TextRun[] = [];
    let text = "";

    for (const item of content.items) {
      if (!("str" in item)) continue; // skip things that aren't text

      // Build the page's full text (hasEOL = "this piece ends a line")
      text += item.str + (item.hasEOL ? "\n" : "");

      if (!item.str.trim()) continue; // skip empty pieces

      // transform = [scaleX, skewY, skewX, scaleY, x, y]. y is measured from the BOTTOM of the page
      const y = item.transform[5];

      runs.push({
        text: item.str,
        sizePt: Math.round(Math.hypot(item.transform[0], item.transform[1])), // text size
        isFooter: y < pageHeight * 0.12, // in the bottom 12% of the page = footer
        // no font or color: PDFs don't give us those easily, so those 2 rules skip PDFs
      });
    }

    slides.push({ number: pageNumber, text, runs, imageCount: 0, imagesWithoutAlt: 0 });
  }

  await loadingTask.destroy(); // free the memory
  return slides;
}