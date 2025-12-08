import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Leaf, Sun, TreeDeciduous, CloudSnow, X, Check } from "lucide-react";
import type { Season } from "@/lib/seasonal";

interface SeasonCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
}

const SEASONS = [
  { id: "spring" as Season, name: "Spring", icon: Leaf, color: "#f9a8d4", bg: "from-pink-200 to-pink-300", preview: "Cherry blossoms & flowers" },
  { id: "summer" as Season, name: "Summer", icon: Sun, color: "#fde047", bg: "from-amber-200 to-amber-300", preview: "Sun rays & blue birds" },
  { id: "autumn" as Season, name: "Autumn", icon: TreeDeciduous, color: "#fb923c", bg: "from-orange-200 to-orange-300", preview: "Falling leaves" },
  { id: "winter" as Season, name: "Winter", icon: CloudSnow, color: "#93c5fd", bg: "from-blue-200 to-blue-300", preview: "Snowflakes" },
];

function getStoredSeason(): Season {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('seasonal-theme');
    if (stored && ['spring', 'summer', 'autumn', 'winter'].includes(stored)) {
      return stored as Season;
    }
  }
  return 'spring';
}

function setStoredSeason(season: Season): void {
  localStorage.setItem('seasonal-theme', season);
  window.dispatchEvent(new CustomEvent('seasonChange', { detail: season }));
}

export default function SeasonCustomizer({ isOpen, onClose }: SeasonCustomizerProps) {
  const [selectedSeason, setSelectedSeason] = useState<Season>(() => getStoredSeason());

  useEffect(() => {
    if (isOpen) {
      setSelectedSeason(getStoredSeason());
    }
  }, [isOpen]);

  const handleSeasonChange = (seasonId: Season) => {
    setSelectedSeason(seasonId);
    setStoredSeason(seasonId);
  };

  if (!isOpen) return null;

  const currentSeason = SEASONS.find(s => s.id === selectedSeason) || SEASONS[0];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-3xl p-5 w-full max-w-[340px] shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <currentSeason.icon className="w-5 h-5" style={{ color: currentSeason.color }} />
              <h2 className="text-lg font-bold text-gray-800">Season Theme</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              data-testid="button-close-season-customizer"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <p className="text-sm text-gray-500 mb-4">Choose a season to change the animations across all pages</p>

          <div className="grid grid-cols-2 gap-3">
            {SEASONS.map((season) => {
              const Icon = season.icon;
              const isSelected = selectedSeason === season.id;
              
              return (
                <button
                  key={season.id}
                  onClick={() => handleSeasonChange(season.id)}
                  className={`relative p-4 rounded-2xl border-2 transition-all ${
                    isSelected
                      ? "border-purple-500 scale-105 shadow-lg"
                      : "border-gray-200 hover:scale-102 hover:border-gray-300"
                  } bg-gradient-to-br ${season.bg}`}
                  data-testid={`season-${season.id}`}
                >
                  {isSelected && (
                    <div className="absolute top-2 right-2">
                      <Check className="w-4 h-4 text-purple-600" />
                    </div>
                  )}
                  <Icon 
                    className="w-8 h-8 mx-auto mb-2" 
                    style={{ color: season.color, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))" }} 
                  />
                  <p className="text-sm font-medium text-gray-800">{season.name}</p>
                  <p className="text-xs text-gray-600 mt-1">{season.preview}</p>
                </button>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
