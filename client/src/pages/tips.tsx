import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Sun, Palette } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import fairyImage from "@assets/E3A495AB-96AF-4961-BC5F-FCF401D4F23C_1764730896550.png";
import BottomMenu from "@/components/BottomMenu";
import FairyCustomizer from "@/components/FairyCustomizer";
import SeasonalParticles from "@/components/SeasonalParticles";
import type { FairyCustomization } from "@shared/schema";

const tips = [
  "Take three slow, deep breaths and unclench your jaw. You don't have to hold everything at once.",
  "Break today into tiny steps. Finish one small thing and let yourself feel proud of it.",
  "Drink a glass of water and stretch your shoulders. Your body is part of your healing too.",
  "Talk to yourself like you would talk to a friend you adore. Be gentle with your tone.",
  "Schedule five minutes to do nothing—no phone, no tasks. Just breathe and notice how you feel.",
  "Write down one thing that's worrying you and one thing that's going well. Both are allowed to exist.",
  "If you feel overwhelmed, pick one thing to do and one thing to drop. You're allowed to choose ease.",
  "Move your body in a way that feels kind: a walk, a wiggle, or just rolling your shoulders.",
  "Ask yourself: What do I need right now—comfort, connection, or calm? Then give yourself a tiny version of it.",
  "Celebrate something small you've already done today. Getting out of bed counts."
];

export default function Tips() {
  const [currentTip, setCurrentTip] = useState(tips[0]);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  const { data: customization } = useQuery<FairyCustomization>({
    queryKey: ["fairy-customization", "tips"],
    queryFn: async () => {
      const res = await fetch("/api/fairy-customizations/tips");
      if (!res.ok) throw new Error("Failed to fetch customization");
      return res.json();
    },
  });

  const showNewTip = () => {
    const newTip = tips[Math.floor(Math.random() * tips.length)];
    setCurrentTip(newTip);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#fffdf2] to-[#f7d998] p-4 font-sans relative overflow-hidden">
      
      {/* Background Ambient Light */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-yellow-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-amber-200/40 rounded-full blur-[120px]" />
      </div>

      {/* Phone Frame */}
      <div className="relative w-full max-w-[390px] min-h-[600px] h-[min(100svh,700px)] bg-gradient-to-b from-[#fff8db] to-[#fad485] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#f7d998] ring-1 ring-white/20 flex flex-col">
        
        {/* Decorative Sparkles */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0.2, scale: 0.5 }}
              animate={{ opacity: [0.2, 0.8, 0.2], scale: [0.5, 1, 0.5] }}
              transition={{ duration: 3 + i, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-1 h-1 bg-white rounded-full shadow-[0_0_8px_white]"
              style={{
                top: `${Math.random() * 80 + 10}%`,
                left: `${Math.random() * 80 + 10}%`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col items-center p-4 h-full">
          
          {/* Header Section */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center mt-2 mb-2"
          >
            <div className="relative w-[8.5rem] h-[8.5rem] mb-1">
              <div 
                className="absolute inset-0 rounded-full blur-2xl opacity-30"
                style={{ backgroundColor: customization?.glowColor || "#fef9c3" }}
              />
              {/* Dress color ring effect */}
              <motion.div
                className="absolute inset-10 rounded-full opacity-40"
                style={{ backgroundColor: customization?.dressColor || "#eab308" }}
                animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* Animated Sparkles around fairy */}
              {[...Array(8)].map((_, i) => {
                const wingStyle = customization?.wingStyle || "butterfly";
                return (
                  <motion.div
                    key={i}
                    className="absolute"
                    style={{
                      top: `${50 + Math.sin(i * (2 * Math.PI / 8)) * 45}%`,
                      left: `${50 + Math.cos(i * (2 * Math.PI / 8)) * 45}%`,
                      backgroundColor: customization?.wingColor || "#fde047",
                      width: wingStyle === "sparkle" ? 8 : 6,
                      height: wingStyle === "sparkle" ? 8 : 6,
                      borderRadius: wingStyle === "dragonfly" ? "2px" : "50%",
                    }}
                    animate={{
                      opacity: [0.3, 1, 0.3],
                      scale: wingStyle === "sparkle" ? [0.3, 1.5, 0.3] : [0.5, 1.2, 0.5],
                      rotate: wingStyle === "dragonfly" ? [0, 180, 360] : 0,
                      boxShadow: [`0 0 4px ${customization?.wingColor || "#fde047"}`, `0 0 12px ${customization?.wingColor || "#fde047"}`, `0 0 4px ${customization?.wingColor || "#fde047"}`],
                    }}
                    transition={{
                      duration: wingStyle === "sparkle" ? 1.5 : 2,
                      repeat: Infinity,
                      delay: i * 0.25,
                      ease: "easeInOut",
                    }}
                  />
                );
              })}
              <img 
                src={fairyImage} 
                alt="Yellow Fairy" 
                className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)]"
              />
              {/* Edit button */}
              <button
                onClick={() => setIsCustomizerOpen(true)}
                className="absolute bottom-2 right-3 w-7 h-7 bg-white/90 rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-colors"
                data-testid="button-customize-fairy-tips"
              >
                <Palette className="w-4 h-4 text-amber-600" />
              </button>
            </div>
            <h1 className="text-xl font-bold text-black tracking-wider uppercase drop-shadow-sm">Self-Help Tips</h1>
            <p className="text-black/70 text-xs font-medium flex items-center gap-1 mt-1">
              <Sun className="w-3 h-3" />
              Little nudges to take care of you
              <Sun className="w-3 h-3" />
            </p>
          </motion.div>

          {/* Tips Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative w-full bg-[#d97706]/30 backdrop-blur-md border border-white/30 rounded-2xl p-4 flex flex-col items-center justify-center flex-1 mb-16 overflow-hidden"
          >
            {/* Seasonal Particles on Card */}
            <SeasonalParticles particleCount={8} />
            
            <h2 className="text-black text-xs font-bold uppercase tracking-widest mb-3">Today's Tip</h2>

            {/* Tip Display Area */}
            <div className="w-full flex-1 flex items-center justify-center mb-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentTip}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white/95 backdrop-blur-xl p-6 rounded-2xl shadow-xl"
                >
                  <p className="text-amber-900 text-base font-medium leading-relaxed text-center">
                    {currentTip}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Button */}
            <motion.button
              onClick={showNewTip}
              whileTap={{ scale: 0.95 }}
              className="group relative w-full max-w-[280px] py-4 rounded-full bg-gradient-to-br from-yellow-100 to-amber-300 text-amber-900 shadow-lg flex items-center justify-center overflow-hidden transition-all duration-300 hover:scale-[1.02]"
              data-testid="button-new-tip"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]" />
              <Sparkles className="w-5 h-5 mr-2" />
              <span className="text-lg font-bold uppercase tracking-wide">Tap for a New Tip</span>
            </motion.button>
          </motion.div>
        </div>

        <BottomMenu />
      </div>

      <FairyCustomizer
        page="tips"
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
      />
    </div>
  );
}
