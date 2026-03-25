import { ChatOllama } from "@langchain/ollama";
import { OllamaEmbeddings } from "@langchain/ollama";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Document } from "@langchain/core/documents";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";

// Initialize models
const llm = new ChatOllama({
  baseUrl: "http://localhost:11434",
  model: "qwen2.5:3b",
  temperature: 0.1, // Low temp for more factual generation
  format: "json", // Force JSON output for structured data
});

const embeddings = new OllamaEmbeddings({
  baseUrl: "http://localhost:11434",
  model: "nomic-embed-text",
});

export interface Flashcard {
  front: string;
  back: string;
}

// Utility: Cosine Similarity
function cosineSimilarity(vecA: number[], vecB: number[]) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * 1. Generates a global topic map from the entire presentation text.
 */
async function generateTopicMap(fullText: string): Promise<string[]> {
  const prompt = PromptTemplate.fromTemplate(`
    You are an expert educator. Look at the following presentation transcript and extract 3 to 6 major themes or topics.
    Return ONLY a JSON object with a key "topics" containing an array of strings. Do not add markdown or conversational text.
    
    TEXT:
    {text}
  `);

  const chain = prompt.pipe(llm).pipe(new StringOutputParser());
  
  try {
    const safeText = fullText.substring(0, 10000); // 10k chars is safe for local 3B model memory
    const response = await chain.invoke({ text: safeText });
    
    const parsed = JSON.parse(response);
    if (parsed.topics && Array.isArray(parsed.topics)) {
      return parsed.topics;
    }
    throw new Error("Invalid format returned for topics.");
  } catch (error) {
    console.error("Error generating topic map:", error);
    return ["Key Concepts from the Presentation"]; // Safe fallback
  }
}

/**
 * 2. Formats flashcards per topic using isolated context retrieved from embedded chunks
 */
async function generateFlashcardsForTopic(
  topic: string, 
  docsContent: string[],
  docEmbeds: number[][],
  userInstructions: string
): Promise<Flashcard[]> {
  // Retrieve the top 5 most relevant chunks for this specific topic using cosine similarity
  const topicEmbed = await embeddings.embedQuery(topic);

  const scoredDocs = docsContent.map((content, idx) => ({
    content,
    score: cosineSimilarity(topicEmbed, docEmbeds[idx])
  }));

  // Sort by similarity descending and pick top 5
  scoredDocs.sort((a, b) => b.score - a.score);
  const topChunks = scoredDocs.slice(0, 5).map(doc => doc.content);
  const contextText = topChunks.join("\n\n");

  const extraInstructions = userInstructions.trim() 
    ? `\n    ADDITIONAL USER INSTRUCTIONS: ${userInstructions}` 
    : "";

  const prompt = PromptTemplate.fromTemplate(`
    You are an AI generating study flashcards. The current main topic is: {topic}.
    Using ONLY the context provided below, create 2 to 4 flashcards that accurately reflect the material.
    Ensure "Subject A" is connected to "Subject B" when possible to provide deeper understanding.${extraInstructions}
    
    Return ONLY a valid JSON object with the shape:
    {{ "flashcards": [ {{ "front": "Question/Term?", "back": "Answer/Definition" }} ] }}
    Do not add extra conversational text or markdown.

    CONTEXT:
    {context}
  `);

  const chain = prompt.pipe(llm).pipe(new StringOutputParser());

  try {
    const response = await chain.invoke({ topic, context: contextText });
    const parsed = JSON.parse(response);
    
    if (parsed.flashcards && Array.isArray(parsed.flashcards)) {
      return parsed.flashcards;
    }
    return [];
  } catch (error) {
    console.error(`Failed generating flashcards for topic ${topic}:`, error);
    return [];
  }
}

/**
 * The main pipeline processing uploaded text.
 */
export async function processRAGPipeline(fullText: string, userInstructions: string = ""): Promise<Flashcard[]> {
  console.log("Starting RAG processing. Splitting text...");
  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });

  const docs = await textSplitter.createDocuments([fullText]);
  const docsContent = docs.map((doc: Document) => doc.pageContent);

  console.log("Generating Document Embeddings locally...");
  // Embed all document chunks once using Ollama
  const docEmbeds = await embeddings.embedDocuments(docsContent);

  console.log("Generating Topic Map...");
  const topicMap = await generateTopicMap(fullText);
  console.log("Topics found:", topicMap);

  const allFlashcards: Flashcard[] = [];
  
  for (const topic of topicMap) {
    console.log(`Generating flashcards for topic: ${topic}`);
    const cards = await generateFlashcardsForTopic(topic, docsContent, docEmbeds, userInstructions);
    allFlashcards.push(...cards);
  }

  // Deduplicate based on the 'front' (question) to ensure no repeated questions
  const seenQuestions = new Set<string>();
  const uniqueCards: Flashcard[] = [];

  for (const card of allFlashcards) {
    if (!card || !card.front) continue;
    
    // Normalize question text to catch slight variations
    const normalizedFront = card.front.trim().toLowerCase();
    
    if (!seenQuestions.has(normalizedFront)) {
      seenQuestions.add(normalizedFront);
      uniqueCards.push(card);
    }
  }

  return uniqueCards;
}
