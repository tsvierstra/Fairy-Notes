import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Moon, Zap, Leaf, Sparkles } from "lucide-react";
import forestArtwork from "@assets/2B103BD4-58A4-4BA2-9E5F-740CA266A6AF_1765079765528.png";
import BottomMenu from "@/components/BottomMenu";
import SeasonalParticles from "@/components/SeasonalParticles";
import SeasonCustomizer from "@/components/SeasonCustomizer";
import CardColorPicker from "@/components/CardColorPicker";
import { getStoredTheme, setStoredTheme, getThemeById, loadStoredTheme } from "@/lib/cardThemes";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { MoodEntry } from "@shared/schema";

const ENERGY_OPTIONS = [
  { value: "exhausted", emoji: "😩", label: "Exhausted" },
  { value: "tired", emoji: "😴", label: "Tired" },
  { value: "low", emoji: "🥱", label: "Low" },
  { value: "okay", emoji: "😐", label: "Okay" },
  { value: "good", emoji: "🙂", label: "Good" },
  { value: "energized", emoji: "😊", label: "Energized" },
  { value: "vibrant", emoji: "⚡", label: "Vibrant" },
] as const;

function getTodayDate() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function Rest() {
  const queryClient = useQueryClient();
  const todayDate = getTodayDate();
  const [selectedEnergy, setSelectedEnergy] = useState<string | null>(null);
  const [tookNap, setTookNap] = useState<boolean | null>(null);
  const [selectedTheme, setSelectedTheme] = useState(() => getStoredTheme("rest"));
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const [isSeasonPickerOpen, setIsSeasonPickerOpen] = useState(false);

  useEffect(() => {
    const stored = loadStoredTheme("rest");
    if (stored !== selectedTheme) {
      setSelectedTheme(stored);
    }
  }, []);

  useEffect(() => {
    setStoredTheme("rest", selectedTheme);
  }, [selectedTheme]);

  const currentTheme = getThemeById(selectedTheme);

  const { data: moodEntry } = useQuery<MoodEntry & { mood: string | null }>({
    queryKey: ["mood", todayDate],
    queryFn: async () => {
      const res = await fetch(`/api/mood/${todayDate}`);
      if (!res.ok) throw new Error("Failed to fetch mood");
      return res.json();
    },
  });

  const moodMutation = useMutation({
    mutationFn: async ({ sleepQuality }: { sleepQuality?: number }) => {
      const currentMood = moodEntry?.mood || "neutral";
      const res = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          date: todayDate, 
          mood: currentMood,
          sleepQuality: sleepQuality ?? moodEntry?.sleepQuality 
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mood", todayDate] });
    },
  });

  const handleSleepChange = (value: number) => {
    moodMutation.mutate({ sleepQuality: value });
  };

  const handleEnergySelect = (energy: string) => {
    setSelectedEnergy(energy);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`energy-${todayDate}`, energy);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(`energy-${todayDate}`);
      if (stored) {
        setSelectedEnergy(stored);
      }
      const napStored = localStorage.getItem(`nap-${todayDate}`);
      if (napStored !== null) {
        setTookNap(napStored === 'true');
      }
    }
  }, [todayDate]);

  const handleNapSelect = (didNap: boolean) => {
    setTookNap(didNap);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`nap-${todayDate}`, String(didNap));
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#e8e0f0] to-[#9b7bb8] p-4 font-sans relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-300/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-indigo-300/40 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-[390px] min-h-[100svh] bg-gradient-to-b from-[#d9d0e8] to-[#8b6ba8] rounded-[40px] shadow-2xl border-[8px] border-[#b9a5d0] ring-1 ring-white/20 flex flex-col overflow-hidden">
        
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

        <div className="relative z-10 flex flex-col p-4 pb-2 md:pb-20 flex-1 overflow-y-auto">
          
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center mb-1"
          >
            <div className="relative w-full mb-1 rounded-2xl overflow-hidden">
              <button
                onClick={() => setIsSeasonPickerOpen(true)}
                className="absolute top-2 right-2 z-30 p-1.5 bg-white/40 backdrop-blur-sm rounded-full hover:bg-white/60 transition-colors"
                data-testid="button-season-rest"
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
                src="/images/fairy-teal.png" 
                alt="Fairy" 
                className="absolute bottom-[15%] right-[40%] w-16 h-auto pointer-events-none drop-shadow-lg"
                style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))', transform: 'scaleX(-1)' }}
              />
            </div>
            <h1 className="text-xl font-bold text-black tracking-wider uppercase drop-shadow-sm">Rest & Recharge</h1>
            <p className="text-black/70 text-xs font-medium flex items-center gap-1 mt-1">
              <Sparkles className="w-3 h-3" />
              Nurture your energy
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
            className={`relative ${currentTheme.cardBg} backdrop-blur-md border border-white/20 rounded-2xl p-3 pb-3 flex flex-col gap-2 md:gap-6 flex-1 mb-2 mt-1`}
          >
            <div className={`${currentTheme.accentBg} rounded-xl p-3 flex items-center gap-3`}>
              <Moon className="w-5 h-5 text-purple-200 flex-shrink-0" />
              <div className="flex-1 flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-black uppercase tracking-wide">Sleep Quality</span>
                  <span className="text-sm font-bold text-purple-800 bg-white/80 px-2.5 py-1 rounded-full shadow-sm" data-testid="text-sleep-value">
                    {moodEntry?.sleepQuality ?? 5}/10
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">😴</span>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={moodEntry?.sleepQuality ?? 5}
                    onChange={(e) => handleSleepChange(parseInt(e.target.value))}
                    className="flex-1 h-3 appearance-none bg-white/70 md:bg-gray-300 rounded-full cursor-pointer shadow-inner [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-7 [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-br [&::-webkit-slider-thumb]:from-purple-300 [&::-webkit-slider-thumb]:to-purple-500 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white"
                    data-testid="slider-sleep-quality"
                  />
                  <span className="text-sm">✨</span>
                </div>
              </div>
            </div>

            <div className={`${currentTheme.accentBg} rounded-xl p-3`}>
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-yellow-300" />
                <span className="text-xs font-semibold text-black uppercase tracking-wide">Energy Check-in</span>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {ENERGY_OPTIONS.map((energy) => (
                  <button
                    key={energy.value}
                    onClick={() => handleEnergySelect(energy.value)}
                    className={`flex flex-col items-center justify-center p-1.5 rounded-lg transition-all ${
                      selectedEnergy === energy.value
                        ? "bg-white shadow-md scale-110 ring-2 ring-purple-300"
                        : "bg-white/30 hover:bg-white/50 hover:scale-105"
                    }`}
                    data-testid={`energy-${energy.value}`}
                    title={energy.label}
                  >
                    <span className="text-lg">{energy.emoji}</span>
                  </button>
                ))}
              </div>
              {selectedEnergy && (
                <p className="text-center text-xs text-black/70 mt-2">
                  Feeling <span className="font-semibold">{ENERGY_OPTIONS.find(e => e.value === selectedEnergy)?.label}</span>
                </p>
              )}
            </div>

            <div className={`${currentTheme.accentBg} rounded-xl p-3`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">😴</span>
                  <span className="text-xs font-semibold text-black uppercase tracking-wide">Did you nap today?</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleNapSelect(true)}
                    className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                      tookNap === true
                        ? "bg-purple-500 text-white shadow-md scale-105"
                        : "bg-white/50 text-black/70 hover:bg-white/70"
                    }`}
                    data-testid="button-nap-yes"
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => handleNapSelect(false)}
                    className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                      tookNap === false
                        ? "bg-purple-500 text-white shadow-md scale-105"
                        : "bg-white/50 text-black/70 hover:bg-white/70"
                    }`}
                    data-testid="button-nap-no"
                  >
                    No
                  </button>
                </div>
              </div>
            </div>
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
