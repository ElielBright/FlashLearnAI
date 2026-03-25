"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, RotateCcw, Download, FileText, FileSpreadsheet, Smartphone } from "lucide-react";
import { exportForAnki, exportAsJSON, exportAsPrintableHTML } from "@/lib/export";

export interface Flashcard {
  front: string;
  back: string;
}

export default function FlashcardViewer({ cards }: { cards: Flashcard[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  if (!cards || cards.length === 0) return null;

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 150);
  };

  const currentCard = cards[currentIndex];

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-8 perspective-1000">
      
      <div className="text-sm font-medium text-muted-foreground tracking-widest uppercase">
        Card {currentIndex + 1} of {cards.length}
      </div>

      {/* The 3D Flippable Card */}
      <div 
        className="w-full aspect-[4/3] cursor-pointer group"
        onClick={() => setIsFlipped(!isFlipped)}
        style={{ perspective: 1000 }}
      >
        <motion.div
          className="w-full h-full relative preserve-3d transition-all duration-500 ease-in-out"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Front of Card */}
          <Card className="absolute w-full h-full backface-hidden shadow-xl border-purple-200 dark:border-purple-800 bg-gradient-to-br from-white to-purple-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-8 text-center">
            <CardContent className="p-0 text-slate-900 dark:text-white text-2xl font-semibold leading-relaxed">
              {currentCard?.front}
            </CardContent>
          </Card>

          {/* Back of Card */}
          <Card className="absolute w-full h-full backface-hidden shadow-xl border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-white to-emerald-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-8 text-center"
                style={{ transform: "rotateY(180deg)" }}>
            <CardContent className="p-0 text-slate-700 dark:text-slate-200 text-xl leading-relaxed">
              {currentCard?.back}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={handlePrev} className="rounded-full shadow-sm hover:shadow-md transition-shadow text-slate-700 dark:text-white border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Button variant="ghost" onClick={() => setIsFlipped(!isFlipped)} className="px-6 flex items-center gap-2 text-slate-700 dark:text-white">
          <RotateCcw className="h-4 w-4" /> Flip
        </Button>
        <Button variant="outline" size="icon" onClick={handleNext} className="rounded-full shadow-sm hover:shadow-md transition-shadow text-slate-700 dark:text-white border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800">
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Export Section */}
      <div className="w-full border-t border-slate-200 dark:border-slate-800 pt-6 mt-2">
        <div className="flex items-center justify-center">
          <Button 
            variant="outline" 
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="flex items-center gap-2 rounded-full px-6 text-slate-700 dark:text-white border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            Export for Offline Use
          </Button>
        </div>

        {showExportMenu && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap justify-center gap-3 mt-4"
          >
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => exportForAnki(cards)}
              className="flex items-center gap-2 rounded-full text-sm text-slate-700 dark:text-white border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
              Anki / Quizlet (.txt)
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => exportAsPrintableHTML(cards)}
              className="flex items-center gap-2 rounded-full text-sm text-slate-700 dark:text-white border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
            >
              <Smartphone className="h-4 w-4 text-purple-500" />
              Offline Flipcards (Phone / Tablet)
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => exportAsJSON(cards)}
              className="flex items-center gap-2 rounded-full text-sm text-slate-700 dark:text-white border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
            >
              <FileText className="h-4 w-4 text-blue-500" />
              JSON Backup
            </Button>
          </motion.div>
        )}
      </div>

    </div>
  );
}
