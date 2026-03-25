import { NextRequest, NextResponse } from "next/server";
import { extractTextFromFile } from "@/lib/extractor";
import { processRAGPipeline } from "@/lib/rag";

// Setting maximum execution time for the API route. RAG with local models takes time.
export const maxDuration = 300; 

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const userInstructions = (formData.get("instructions") as string) || "";

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Convert Next.js File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    console.log("Extracting text from uploaded file...");
    const rawText = await extractTextFromFile(buffer, file.name);

    if (!rawText || rawText.trim().length === 0) {
      return NextResponse.json({ error: "Could not extract informative text from the document" }, { status: 400 });
    }

    console.log("Running map-reduce RAG pipeline to generate flashcards...");
    console.log("User instructions:", userInstructions || "(none)");
    const flashcards = await processRAGPipeline(rawText, userInstructions);

    return NextResponse.json({ flashcards }, { status: 200 });
  } catch (error) {
    console.error("API error during processing:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal Server Error" }, 
      { status: 500 }
    );
  }
}
