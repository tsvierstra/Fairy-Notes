import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Leaf } from "lucide-react";
import forestArtwork from "@assets/2B103BD4-58A4-4BA2-9E5F-740CA266A6AF_1765079765528.png";
import BottomMenu from "@/components/BottomMenu";
import SeasonalParticles from "@/components/SeasonalParticles";
import SeasonCustomizer from "@/components/SeasonCustomizer";
import CardColorPicker from "@/components/CardColorPicker";
import { getStoredTheme, setStoredTheme, getThemeById, loadStoredTheme } from "@/lib/cardThemes";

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
  const [selectedTheme, setSelectedTheme] = useState(() => getStoredTheme("affirmations"));
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const [isSeasonPickerOpen, setIsSeasonPickerOpen] = useState(false);

  useEffect(() => {
    const stored = loadStoredTheme("affirmations");
    if (stored !== selectedTheme) {
      setSelectedTheme(stored);
    }
  }, []);

  useEffect(() => {
    setStoredTheme("affirmations", selectedTheme);
  }, [selectedTheme]);

  const currentTheme = getThemeById(selectedTheme);

  const showAffirmation = () => {
    let random = affirmations[Math.floor(Math.random() * affirmations.length)];
    while (random === currentAffirmation && affirmations.length > 1) {
      random = affirmations[Math.floor(Math.random() * affirmations.length)];
    }
    setCurrentAffirmation(random);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#f2faf9] to-[#99d6d0] p-4 font-sans relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-teal-300/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-cyan-300/40 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-[390px] min-h-[100svh] bg-gradient-to-b from-[#d9f0ed] to-[#6dc4ba] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#99d6d0] ring-1 ring-white/20 flex flex-col">
        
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

        <div className="relative z-10 flex flex-col items-center p-4 pb-2 md:pb-20 flex-1 overflow-y-auto">
          
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center mb-1 w-full"
          >
            <div className="relative w-full mb-1 rounded-2xl overflow-hidden">
              <button
                onClick={() => setIsSeasonPickerOpen(true)}
                className="absolute top-2 right-2 z-30 p-1.5 bg-white/40 backdrop-blur-sm rounded-full hover:bg-white/60 transition-colors"
                data-testid="button-season-home"
              >
                <Leaf className="w-4 h-4 text-emerald-600" />
              </button>
              <img 
                src={forestArtwork} 
                alt="Enchanted Forest" 
                className="w-full h-auto object-contain"
              />
              <SeasonalParticles particleCount={12} />
              <img 
                src="/images/fairy-rose.png" 
                alt="Fairy" 
                className="absolute bottom-[10%] right-[20%] w-16 h-auto pointer-events-none drop-shadow-lg"
                style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))', transform: 'scaleX(-1)' }}
              />
            </div>
            <h1 className="text-xl font-bold text-black tracking-wider uppercase drop-shadow-sm">Affirmations</h1>
            <p className="text-black/70 text-xs font-medium flex items-center gap-1 mt-1">
              <Sparkles className="w-3 h-3" />
              Tap below to receive your message
              <Sparkles className="w-3 h-3" />
            </p>
          </motion.div>

          <CardColorPicker
            isOpen={isColorPickerOpen}
            onToggle={() => setIsColorPickerOpen(!isColorPickerOpen)}
            selectedTheme={selectedTheme}
            onSelectTheme={setSelectedTheme}
            label=""
          />

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`relative w-full ${currentTheme.cardBg} backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col items-center justify-center flex-1 mt-4 mb-2 overflow-hidden`}
          >
            <h2 className="text-black text-xs font-bold uppercase tracking-widest mb-3">Today's Peace</h2>

            <div className="w-full min-h-[100px] flex items-center justify-center mb-4">
              <AnimatePresence mode="wait">
                {currentAffirmation ? (
                  <motion.div
                    key="affirmation"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={`${currentTheme.accentBg} backdrop-blur-xl p-7 rounded-2xl shadow-xl text-center`}
                  >
                    <p className={`${currentTheme.buttonText} text-2xl leading-relaxed`} style={{ fontFamily: "'Caveat', 'Outfit', sans-serif", fontWeight: 500 }}>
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

            <motion.button
              onClick={showAffirmation}
              onMouseEnter={() => setIsButtonHovered(true)}
              onMouseLeave={() => setIsButtonHovered(false)}
              whileTap={{ scale: 0.95 }}
              className={`group relative w-full max-w-[240px] py-3 rounded-full bg-gradient-to-br ${currentTheme.buttonGradient} ${currentTheme.buttonText} shadow-lg flex items-center justify-center overflow-hidden transition-all duration-300 hover:scale-[1.02]`}
              data-testid="button-affirmation"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]" />
              <Sparkles className={`w-5 h-5 mr-2 transition-transform duration-500 ${isButtonHovered ? 'rotate-12 scale-110' : ''}`} />
              <span className="text-base font-bold uppercase tracking-wide">Tap for Peace</span>
            </motion.button>
          </motion.div>
        </div>

        <BottomMenu />
      </div>
      
      <SeasonCustomizer 
        isOpen={isSeasonPickerOpen} 
        onClose={() => setIsSeasonPickerOpen(false)} 
      />
    </div>
  );
}
