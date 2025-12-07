import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Palette } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import tealFairyImage from "@assets/FEBCA86C-5DFD-4467-99A8-A09260BDFC44_1764727971813.png";
import BottomMenu from "@/components/BottomMenu";
import FairyCustomizer from "@/components/FairyCustomizer";
import SeasonalParticles from "@/components/SeasonalParticles";
import type { FairyCustomization } from "@shared/schema";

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
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  const { data: customization } = useQuery<FairyCustomization>({
    queryKey: ["fairy-customization", "affirmations"],
    queryFn: async () => {
      const res = await fetch("/api/fairy-customizations/affirmations");
      if (!res.ok) throw new Error("Failed to fetch customization");
      return res.json();
    },
  });

  const showAffirmation = () => {
    // Pick a random affirmation different from current one
    let random = affirmations[Math.floor(Math.random() * affirmations.length)];
    while (random === currentAffirmation && affirmations.length > 1) {
      random = affirmations[Math.floor(Math.random() * affirmations.length)];
    }
    setCurrentAffirmation(random);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#f2faf9] to-[#99d6d0] p-4 font-sans relative overflow-hidden">
      
      {/* Background Ambient Light */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-teal-300/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-cyan-300/40 rounded-full blur-[120px]" />
      </div>

      {/* Phone Frame */}
      <div className="relative w-full max-w-[390px] min-h-[600px] h-[min(100svh,700px)] bg-gradient-to-b from-[#d9f0ed] to-[#6dc4ba] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#99d6d0] ring-1 ring-white/20 flex flex-col">
        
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
            <div className="relative w-[7.7rem] h-[7.7rem] mb-1">
              <div 
                className="absolute inset-0 rounded-full blur-2xl opacity-30"
                style={{ backgroundColor: customization?.glowColor || "#b2f5ea" }}
              />
              {/* Dress color ring effect */}
              <motion.div
                className="absolute inset-7 rounded-full opacity-40"
                style={{ backgroundColor: customization?.dressColor || "#0fa5b8" }}
                animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* Animated Sparkles around fairy */}
              {[...Array(8)].map((_, i) => {
                const wingStyle = customization?.wingStyle || "butterfly";
                const sparkleSize = wingStyle === "sparkle" ? 3 : 2;
                const sparkleShape = wingStyle === "dragonfly" ? "rounded-sm" : "rounded-full";
                return (
                  <motion.div
                    key={i}
                    className={`absolute w-${sparkleSize} h-${sparkleSize} ${sparkleShape}`}
                    style={{
                      top: `${50 + Math.sin(i * (2 * Math.PI / 8)) * 52}%`,
                      left: `${50 + Math.cos(i * (2 * Math.PI / 8)) * 52}%`,
                      backgroundColor: customization?.wingColor || "#67e8f9",
                      width: wingStyle === "sparkle" ? 8 : 6,
                      height: wingStyle === "sparkle" ? 8 : 6,
                      borderRadius: wingStyle === "dragonfly" ? "2px" : "50%",
                    }}
                    animate={{
                      opacity: [0.3, 1, 0.3],
                      scale: wingStyle === "sparkle" ? [0.3, 1.5, 0.3] : [0.5, 1.2, 0.5],
                      rotate: wingStyle === "dragonfly" ? [0, 180, 360] : 0,
                      boxShadow: [`0 0 4px ${customization?.wingColor || "#67e8f9"}`, `0 0 12px ${customization?.wingColor || "#67e8f9"}`, `0 0 4px ${customization?.wingColor || "#67e8f9"}`],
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
                src={tealFairyImage} 
                alt="Teal Fairy" 
                className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)]"
              />
              {/* Edit button */}
              <button
                onClick={() => setIsCustomizerOpen(true)}
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-white/90 rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-colors"
                data-testid="button-customize-fairy-affirmations"
              >
                <Palette className="w-4 h-4 text-teal-600" />
              </button>
            </div>
            <h1 className="text-xl font-bold text-black tracking-wider uppercase drop-shadow-sm">Affirmations</h1>
            <p className="text-black/70 text-xs font-medium flex items-center gap-1 mt-1">
              <Sparkles className="w-3 h-3" />
              Tap below to receive your message
              <Sparkles className="w-3 h-3" />
            </p>
          </motion.div>

          {/* Main Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative w-full bg-[#00897b]/40 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col items-center justify-center flex-1 mt-4 mb-16 overflow-hidden"
          >
            {/* Seasonal Particles on Card */}
            <SeasonalParticles particleCount={8} />
            
            <h2 className="text-black text-xs font-bold uppercase tracking-widest mb-3">Today's Peace</h2>

            {/* Affirmation Display Area */}
            <div className="w-full min-h-[100px] flex items-center justify-center mb-4">
              <AnimatePresence mode="wait">
                {currentAffirmation ? (
                  <motion.div
                    key="affirmation"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white/95 backdrop-blur-xl p-7 rounded-2xl shadow-xl text-center"
                  >
                    <p className="text-teal-800 text-2xl leading-relaxed" style={{ fontFamily: "'Caveat', 'Outfit', sans-serif", fontWeight: 500 }}>
                      "{currentAffirmation}"
                    </p>
                  </motion.div>
                ) : (
                  <motion.p
                    key="placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-black/50 text-center italic"
                  >
                    Your affirmation will appear here
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Button */}
            <motion.button
              onClick={showAffirmation}
              onMouseEnter={() => setIsButtonHovered(true)}
              onMouseLeave={() => setIsButtonHovered(false)}
              whileTap={{ scale: 0.95 }}
              className="group relative w-full max-w-[240px] py-3 rounded-full bg-gradient-to-br from-teal-100 to-teal-300 text-teal-900 shadow-lg flex items-center justify-center overflow-hidden transition-all duration-300 hover:scale-[1.02]"
              data-testid="button-affirmation"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]" />
              <Sparkles className={`w-4 h-4 mr-2 transition-transform duration-500 ${isButtonHovered ? 'rotate-12 scale-110' : ''}`} />
              <span className="text-sm font-bold uppercase tracking-wide">Tap for Peace</span>
            </motion.button>
          </motion.div>
        </div>

        <BottomMenu />
      </div>

      <FairyCustomizer
        page="affirmations"
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
      />
    </div>
  );
}
