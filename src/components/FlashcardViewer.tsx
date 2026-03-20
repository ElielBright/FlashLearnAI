"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

export interface Flashcard {
  front: string;
  back: string;
}

export default function FlashcardViewer({ cards }: { cards: Flashcard[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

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
          <Card className="absolute w-full h-full backface-hidden shadow-xl border-purple-100 dark:border-purple-900 bg-gradient-to-br from-white to-purple-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-8 text-center text-2xl font-medium">
            <CardContent className="p-0">
              {currentCard?.front}
            </CardContent>
          </Card>

          {/* Back of Card */}
          <Card className="absolute w-full h-full backface-hidden shadow-xl border-emerald-100 dark:border-emerald-900 bg-gradient-to-br from-white to-emerald-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-8 text-center text-xl"
                style={{ transform: "rotateY(180deg)" }}>
            <CardContent className="p-0 text-muted-foreground leading-relaxed">
              {currentCard?.back}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={handlePrev} className="rounded-full shadow-sm hover:shadow-md transition-shadow">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Button variant="ghost" onClick={() => setIsFlipped(!isFlipped)} className="px-6 flex items-center gap-2">
          <RotateCcw className="h-4 w-4" /> Loop
        </Button>
        <Button variant="outline" size="icon" onClick={handleNext} className="rounded-full shadow-sm hover:shadow-md transition-shadow">
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

    </div>
  );
}
