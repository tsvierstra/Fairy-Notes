import { motion, AnimatePresence } from "framer-motion";
import { Paintbrush } from "lucide-react";
import { CARD_THEMES } from "@/lib/cardThemes";

interface CardColorPickerProps {
  isOpen: boolean;
  onToggle: () => void;
  selectedTheme: string;
  onSelectTheme: (themeId: string) => void;
  label?: string;
}

export default function CardColorPicker({
  isOpen,
  onToggle,
  selectedTheme,
  onSelectTheme,
  label = "Your Card"
}: CardColorPickerProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-black/60 font-medium">{label}</span>
        <button
          onClick={onToggle}
          className="flex items-center gap-1 px-2 py-1 bg-white/30 rounded-full hover:bg-white/50 transition-colors"
          data-testid="button-card-colors"
        >
          <Paintbrush className="w-3 h-3 text-purple-600" />
          <span className="text-xs text-purple-600 font-medium">Colors</span>
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-3"
          >
            <div className="bg-white/30 backdrop-blur-sm rounded-xl p-3">
              <p className="text-xs text-black/60 mb-2 text-center">Choose a color theme</p>
              <div className="grid grid-cols-3 gap-2">
                {CARD_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => onSelectTheme(theme.id)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
                      selectedTheme === theme.id 
                        ? 'bg-white/60 ring-2 ring-purple-400' 
                        : 'bg-white/20 hover:bg-white/40'
                    }`}
                    data-testid={`button-theme-${theme.id}`}
                  >
                    <div className="flex gap-0.5">
                      {theme.preview.map((color, i) => (
                        <div
                          key={i}
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] text-black/70 font-medium">{theme.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
