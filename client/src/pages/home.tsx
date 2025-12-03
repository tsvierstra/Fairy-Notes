import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import lotusImage from "@assets/generated_images/serene_lotus_flower_on_calm_water_illustration.png";
import tealFairyImage from "@assets/generated_images/cute_teal_fairy_on_black_background.png";
import BottomMenu from "@/components/BottomMenu";

const affirmations = [
  "I choose peace today.",
  "I am safe and supported.",
  "My heart is soft and strong.",
  "I trust my journey.",
  "I allow myself to bloom.",
  "I am worthy of rest.",
  "I bring calm wherever I go.",
  "I choose to feel grounded today.",
  "I am gentle with myself."
];

export default function Home() {
  const [currentAffirmation, setCurrentAffirmation] = useState<string | null>(null);
  const [isButtonHovered, setIsButtonHovered] = useState(false);

  const showAffirmation = () => {
    // Pick a random affirmation
    const random = affirmations[Math.floor(Math.random() * affirmations.length)];
    setCurrentAffirmation(random);
    
    // Auto hide after 3 seconds like the original code
    setTimeout(() => setCurrentAffirmation(null), 3000);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-neutral-900 p-4 font-sans">
      {/* Phone Frame Wrapper */}
      <div className="relative w-full max-w-[390px] aspect-[9/19.5] bg-background rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-neutral-800 ring-1 ring-white/20">
        
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src={lotusImage} 
            alt="Serene Lotus Background" 
            className="w-full h-full object-cover opacity-90"
          />
          {/* Gradient Overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-teal-900/20 via-transparent to-teal-900/60" />
        </div>

        {/* Content Layer */}
        <div className="relative z-10 h-full flex flex-col items-center pt-12 px-6">
          
          {/* Fairy Header */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="w-48 h-48 mb-4 relative"
          >
             <div className="absolute inset-0 bg-teal-400/20 rounded-full blur-3xl" />
             <img 
               src={tealFairyImage} 
               alt="Teal Fairy" 
               className="w-full h-full object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] mix-blend-screen" 
             />
          </motion.div>

          {/* Header */}
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="text-5xl font-hand text-white drop-shadow-md text-center"
          >
            Daily Affirmations
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-white/90 mt-2 text-center font-light text-lg"
          >
            Tap below to receive your message
          </motion.p>

          {/* Interactive Area / Button */}
          <div className="mt-32 w-full flex justify-center">
            <motion.button
              onClick={showAffirmation}
              onMouseEnter={() => setIsButtonHovered(true)}
              onMouseLeave={() => setIsButtonHovered(false)}
              whileTap={{ scale: 0.95 }}
              className="group relative w-64 h-20 rounded-full bg-white/10 backdrop-blur-md border border-white/30 shadow-lg flex items-center justify-center overflow-hidden transition-all duration-300 hover:bg-white/20"
              data-testid="button-affirmation"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]" />
              <Sparkles className={`w-6 h-6 text-white mr-3 transition-transform duration-500 ${isButtonHovered ? 'rotate-12 scale-110' : ''}`} />
              <span className="text-xl font-medium text-white tracking-wide">Tap for Peace</span>
            </motion.button>
          </div>

        </div>

        {/* Floating Affirmation Popup */}
        <AnimatePresence>
          {currentAffirmation && (
            <motion.div
              initial={{ opacity: 0, y: 50, x: "-50%" }}
              animate={{ opacity: 1, y: 0, x: "-50%" }}
              exit={{ opacity: 0, y: 20, x: "-50%" }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="fixed bottom-32 left-1/2 w-[85%] max-w-[340px] bg-white/95 backdrop-blur-xl p-6 rounded-2xl shadow-xl text-center z-50"
            >
              <p className="text-teal-900 text-2xl font-hand font-medium leading-relaxed">
                "{currentAffirmation}"
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <BottomMenu />

      </div>
    </div>
  );
}
