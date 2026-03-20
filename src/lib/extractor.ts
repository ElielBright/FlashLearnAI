import * as fs from 'fs';
import * as path from 'path';
import officeParser from 'officeparser';

/**
 * Extracts raw text from an uploaded PPTX, DOCX, or PDF file buffers.
 * Uses a safe temporary file technique since officeparser primarily works with file paths.
 */
export async function extractTextFromFile(buffer: Buffer, originalFilename: string): Promise<string> {
  const tempDir = path.join(process.cwd(), 'tmp');
  
  // Ensure temp directory exists
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  // Generate a unique filename to prevent collisions
  const uniqueId = Math.random().toString(36).substring(2, 15);
  const safeFilename = `${uniqueId}-${originalFilename.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  const tempFilePath = path.join(tempDir, safeFilename);

  try {
    // Write buffer to temp file
    fs.writeFileSync(tempFilePath, buffer);
    
    // Parse the office file
    // @ts-ignore - officeparser TS definitions are occasionally missing parseOfficeAsync despite it existing at runtime.
    const text = await officeParser.parseOfficeAsync(tempFilePath);
    
    if (!text) {
      throw new Error("No text found in this presentation.");
    }
    
    return text.trim();
  } catch (error) {
    console.error("Extraction error:", error);
    throw new Error(`Failed to extract text: ${error instanceof Error ? error.message : "Unknown error"}`);
  } finally {
    // Clean up temp file
    if (fs.existsSync(tempFilePath)) {
      try {
        fs.unlinkSync(tempFilePath);
      } catch (e) {
        console.error("Failed to delete temp file:", e);
      }
    }
  }
}
