"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Loader2, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import FlashcardViewer, { Flashcard } from "@/components/FlashcardViewer";

const loadingMessages = [
  "Extracting raw text from presentation...",
  "Running Map-Reduce with Qwen2.5:3b...",
  "Clustering related topics...",
  "Generating cross-referenced flashcards...",
  "Finalizing flashcard deck..."
];

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isUploading) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % loadingMessages.length);
      }, 8000); // RAG takes a while locally
    }
    return () => clearInterval(interval);
  }, [isUploading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setError(null);
    setFlashcards([]);
    setLoadingMsgIdx(0);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/process", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to process the presentation");
      }

      if (data.flashcards && data.flashcards.length > 0) {
        setFlashcards(data.flashcards);
      } else {
        setError("No flashcards could be generated from this document.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 pb-20">
      
      {/* Navbar Minimal */}
      <nav className="w-full p-6 flex items-center gap-3 font-bold text-2xl tracking-tight text-slate-800 dark:text-slate-100">
        <Image src="/logo.svg" alt="FlashLearnAI Logo" width={40} height={40} className="drop-shadow-md hover:scale-105 transition-transform" />
        FlashLearn<span className="text-purple-600 dark:text-purple-400">AI</span>
      </nav>

      <div className="max-w-4xl mx-auto px-4 pt-12">
        
        {/* Header */}
        {!flashcards.length && !isUploading && (
          <div className="text-center mb-12 space-y-4">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Turn presentations into <br className="hidden md:block"/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-emerald-500">
                connected knowledge.
              </span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Upload your PPTX slides. Our local AI will analyze the entire document, connect related topics, and generate beautiful study flashcards.
            </p>
          </div>
        )}

        {/* Upload State */}
        {!flashcards.length && !isUploading && (
          <div 
            className="w-full max-w-xl mx-auto border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm rounded-3xl p-12 text-center transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer shadow-sm hover:shadow-md"
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".pptx,.pdf,.docx" 
              onChange={handleFileChange}
            />
            <Layers className="w-16 h-16 mx-auto text-slate-400 mb-6" />
            <h3 className="text-xl font-semibold mb-2 text-slate-800 dark:text-slate-200">
              {file ? file.name : "Click to browse or drag your file"}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">
              Supports .pptx for optimal context-aware RAG extraction.
            </p>
            
            <Button 
              size="lg" 
              className="w-full bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white rounded-full font-medium"
              onClick={(e) => {
                e.stopPropagation();
                if(file) handleUpload();
                else fileInputRef.current?.click();
              }}
            >
              {file ? "Generate Flashcards" : "Select Presentation"}
            </Button>

            {error && (
              <div className="mt-6 text-red-500 text-sm bg-red-50 dark:bg-red-500/10 p-4 rounded-xl">
                {error}
              </div>
            )}
          </div>
        )}

        {/* Loading State */}
        {isUploading && (
          <div className="w-full max-w-xl mx-auto flex flex-col items-center justify-center p-20 space-y-8 animate-in fade-in duration-500">
            <div className="relative">
              <div className="absolute inset-0 bg-purple-500 blur-xl opacity-20 rounded-full"></div>
              <Loader2 className="w-16 h-16 text-purple-600 animate-spin relative z-10" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                AI is studying your file...
              </h3>
              <p className="text-slate-500 dark:text-slate-400 animate-pulse">
                {loadingMessages[loadingMsgIdx]}
              </p>
            </div>
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-500 to-emerald-500 animate-[progress_2s_ease-in-out_infinite]" style={{ width: '60%' }}></div>
            </div>
            <p className="text-xs text-slate-400 max-w-xs text-center">
              Processing time depends on your computer&apos;s speed and the size of the document. Keep this page open.
            </p>
          </div>
        )}

        {/* Results State */}
        {flashcards.length > 0 && !isUploading && (
          <div className="animate-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                Your Knowledge Deck
              </h2>
              <Button variant="outline" onClick={() => setFlashcards([])} className="rounded-full">
                Upload Another
              </Button>
            </div>
            <FlashcardViewer cards={flashcards} />
          </div>
        )}

      </div>
    </main>
  );
}
