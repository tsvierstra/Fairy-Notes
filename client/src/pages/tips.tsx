import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Sun, Leaf } from "lucide-react";
import forestArtwork from "@assets/2B103BD4-58A4-4BA2-9E5F-740CA266A6AF_1765079765528.png";
import BottomMenu from "@/components/BottomMenu";
import SeasonalParticles from "@/components/SeasonalParticles";
import SeasonCustomizer from "@/components/SeasonCustomizer";
import CardColorPicker from "@/components/CardColorPicker";
import { getStoredTheme, setStoredTheme, getThemeById, loadStoredTheme } from "@/lib/cardThemes";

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
  const [selectedTheme, setSelectedTheme] = useState(() => getStoredTheme("tips"));
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const [isSeasonPickerOpen, setIsSeasonPickerOpen] = useState(false);

  useEffect(() => {
    const stored = loadStoredTheme("tips");
    if (stored !== selectedTheme) {
      setSelectedTheme(stored);
    }
  }, []);

  useEffect(() => {
    setStoredTheme("tips", selectedTheme);
  }, [selectedTheme]);

  const currentTheme = getThemeById(selectedTheme);

  const showNewTip = () => {
    const newTip = tips[Math.floor(Math.random() * tips.length)];
    setCurrentTip(newTip);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#fffdf2] to-[#f7d998] p-4 font-sans relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-yellow-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-amber-200/40 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-[390px] min-h-[100svh] bg-gradient-to-b from-[#fff8db] to-[#fad485] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#f7d998] ring-1 ring-white/20 flex flex-col">
        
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
                data-testid="button-season-tips"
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
                src="/images/fairy-yellow.png" 
                alt="Fairy" 
                className="absolute bottom-[10%] right-[20%] w-16 h-auto pointer-events-none drop-shadow-lg"
                style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))', transform: 'scaleX(-1)' }}
              />
            </div>
            <h1 className="text-xl font-bold text-black tracking-wider uppercase drop-shadow-sm">Self-Help Tips</h1>
            <p className="text-black/70 text-xs font-medium flex items-center gap-1 mt-1">
              <Sun className="w-3 h-3" />
              Little nudges to take care of you
              <Sun className="w-3 h-3" />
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
            className={`relative w-full ${currentTheme.cardBg} backdrop-blur-md border border-white/30 rounded-2xl p-4 flex flex-col items-center justify-center flex-1 mb-2 overflow-hidden mt-4`}
          >
            <h2 className="text-black text-xs font-bold uppercase tracking-widest mb-3">Today's Tip</h2>

            <div className="w-full flex-1 flex items-center justify-center mb-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentTip}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`${currentTheme.accentBg} backdrop-blur-xl p-6 rounded-2xl shadow-xl`}
                >
                  <p className={`${currentTheme.buttonText} text-base font-medium leading-relaxed text-center`}>
                    {currentTip}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <motion.button
              onClick={showNewTip}
              whileTap={{ scale: 0.95 }}
              className={`group relative w-full max-w-[280px] py-4 rounded-full bg-gradient-to-br ${currentTheme.buttonGradient} ${currentTheme.buttonText} shadow-lg flex items-center justify-center overflow-hidden transition-all duration-300 hover:scale-[1.02]`}
              data-testid="button-new-tip"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]" />
              <Sparkles className="w-5 h-5 mr-2" />
              <span className="text-sm font-bold uppercase tracking-wide">Tap for a New Tip</span>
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
