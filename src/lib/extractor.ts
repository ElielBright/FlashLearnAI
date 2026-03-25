import * as path from 'path';
import JSZip from 'jszip';
import mammoth from 'mammoth';

/**
 * Extracts raw text from PPTX, DOCX, XLSX, or PDF file buffers
 * using dedicated, battle-tested libraries for each format.
 */
export async function extractTextFromFile(buffer: Buffer, originalFilename: string): Promise<string> {
  const ext = path.extname(originalFilename).toLowerCase();

  try {
    let text = "";

    switch (ext) {
      case ".pptx":
        text = await extractPptx(buffer);
        break;
      case ".docx":
        text = await extractDocx(buffer);
        break;
      case ".pdf":
        text = await extractPdf(buffer);
        break;
      case ".xlsx":
        text = await extractXlsx(buffer);
        break;
      case ".png":
      case ".jpg":
      case ".jpeg":
      case ".webp":
      case ".bmp":
        text = await extractImage(buffer);
        break;
      default:
        throw new Error(`Unsupported file type: ${ext}`);
    }

    if (!text || text.trim().length === 0) {
      throw new Error("No text content found in this document.");
    }

    return text.trim();
  } catch (error) {
    console.error("Extraction error:", error);
    throw new Error(`Failed to extract text: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Extract text from PPTX by unzipping and parsing slide XML files.
 * PPTX is a ZIP archive containing XML slides.
 */
async function extractPptx(buffer: Buffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const slideTexts: string[] = [];

  // Get all slide XML files, sorted by slide number
  const slideFiles = Object.keys(zip.files)
    .filter(name => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .sort((a, b) => {
      const numA = parseInt(a.match(/slide(\d+)/i)?.[1] || "0");
      const numB = parseInt(b.match(/slide(\d+)/i)?.[1] || "0");
      return numA - numB;
    });

  for (const slideFile of slideFiles) {
    const xmlContent = await zip.files[slideFile].async("text");
    // Extract all text between <a:t> tags (PowerPoint text elements)
    const textMatches = xmlContent.match(/<a:t[^>]*>([^<]*)<\/a:t>/g);
    if (textMatches) {
      const slideText = textMatches
        .map(match => match.replace(/<[^>]+>/g, ""))
        .join(" ");
      slideTexts.push(slideText);
    }
  }

  return slideTexts.join("\n\n");
}

/**
 * Extract text from DOCX using mammoth (very reliable).
 */
async function extractDocx(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

/**
 * Extract text from PDF using pdf-parse.
 */
async function extractPdf(buffer: Buffer): Promise<string> {
  // Polyfill browser globals that pdfjs-dist expects but don't exist in Node.js
  const g = globalThis as Record<string, unknown>;
  if (typeof g.DOMMatrix === "undefined") {
    g.DOMMatrix = class DOMMatrix {
      m: number[];
      constructor(init?: string | number[]) {
        this.m = Array.isArray(init) ? init : [1, 0, 0, 1, 0, 0];
      }
      get a() { return this.m[0]; }
      get b() { return this.m[1]; }
      get c() { return this.m[2]; }
      get d() { return this.m[3]; }
      get e() { return this.m[4]; }
      get f() { return this.m[5]; }
      isIdentity = true;
      is2D = true;
    } as unknown as typeof globalThis.DOMMatrix;
  }

  // Import from the internal lib path to skip pdf-parse's index.js which
  // runs a test PDF open() check at load time — fails in Next.js server bundles.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfParseModule = require("pdf-parse/lib/pdf-parse.js");
  const pdfParse = typeof pdfParseModule === "function"
    ? pdfParseModule
    : pdfParseModule.default;
  const result = await pdfParse(buffer);
  return result.text;
}

/**
 * Extract text from XLSX by unzipping and parsing shared strings + sheet XML.
 */
async function extractXlsx(buffer: Buffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const texts: string[] = [];

  // Parse shared strings (where Excel stores most text)
  const sharedStringsFile = zip.files["xl/sharedStrings.xml"];
  if (sharedStringsFile) {
    const xml = await sharedStringsFile.async("text");
    const matches = xml.match(/<t[^>]*>([^<]*)<\/t>/g);
    if (matches) {
      matches.forEach(match => {
        const text = match.replace(/<[^>]+>/g, "");
        if (text.trim()) texts.push(text);
      });
    }
  }

  return texts.join("\n");
}

/**
 * Extract text from images using Tesseract.js OCR.
 */
async function extractImage(buffer: Buffer): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng");
  const { data: { text } } = await worker.recognize(buffer);
  await worker.terminate();
  return text;
}
