import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Save, Trash2, Sparkles, Moon } from "lucide-react";
import forestArtwork from "@assets/2B103BD4-58A4-4BA2-9E5F-740CA266A6AF_1765079765528.png";
import BottomMenu from "@/components/BottomMenu";
import SeasonalParticles from "@/components/SeasonalParticles";
import CardColorPicker from "@/components/CardColorPicker";
import { getStoredTheme, setStoredTheme, getThemeById, loadStoredTheme } from "@/lib/cardThemes";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { MoodEntry } from "@shared/schema";

const MOOD_OPTIONS = [
  { value: "happy", emoji: "😊", label: "Happy" },
  { value: "sad", emoji: "😢", label: "Sad" },
  { value: "neutral", emoji: "😐", label: "Neutral" },
  { value: "stressed", emoji: "😰", label: "Stressed" },
  { value: "excited", emoji: "🤩", label: "Excited" },
  { value: "calm", emoji: "😌", label: "Calm" },
  { value: "tired", emoji: "😴", label: "Tired" },
] as const;

function getTodayDate() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatDate(date: Date) {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function Journal() {
  const queryClient = useQueryClient();
  const todayDate = getTodayDate();
  const [content, setContent] = useState("");
  const [selectedTheme, setSelectedTheme] = useState(() => getStoredTheme("journal"));
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);

  useEffect(() => {
    const stored = loadStoredTheme("journal");
    if (stored !== selectedTheme) {
      setSelectedTheme(stored);
    }
  }, []);

  useEffect(() => {
    setStoredTheme("journal", selectedTheme);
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
    mutationFn: async ({ mood, sleepQuality }: { mood?: string; sleepQuality?: number }) => {
      const currentMood = mood || moodEntry?.mood;
      if (!currentMood) {
        throw new Error("Mood is required");
      }
      const res = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          date: todayDate, 
          mood: currentMood,
          sleepQuality: sleepQuality ?? moodEntry?.sleepQuality 
        }),
      });
      if (!res.ok) throw new Error("Failed to save mood");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mood", todayDate] });
    },
  });

  const handleMoodSelect = (mood: string) => {
    moodMutation.mutate({ mood });
  };

  const handleSleepChange = (value: number) => {
    if (moodEntry?.mood) {
      moodMutation.mutate({ sleepQuality: value });
    } else {
      moodMutation.mutate({ mood: "neutral", sleepQuality: value });
    }
  };

  const { data: entry, isLoading } = useQuery({
    queryKey: ["journal", todayDate],
    queryFn: async () => {
      const res = await fetch(`/api/journal/${todayDate}`);
      if (!res.ok) throw new Error("Failed to fetch journal entry");
      return res.json();
    },
  });

  useEffect(() => {
    if (entry?.content) {
      setContent(entry.content);
    }
  }, [entry]);

  const saveMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: todayDate, content }),
      });
      if (!res.ok) throw new Error("Failed to save journal entry");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["journal", todayDate] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/journal/${todayDate}`, {
        method: "DELETE",
      });
      if (!res.ok && res.status !== 404) throw new Error("Failed to delete journal entry");
    },
    onSuccess: () => {
      setContent("");
      queryClient.invalidateQueries({ queryKey: ["journal", todayDate] });
    },
  });

  const autoSave = useCallback(() => {
    if (content.trim()) {
      saveMutation.mutate(content);
    }
  }, [content, saveMutation]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (content !== entry?.content && content.trim()) {
        saveMutation.mutate(content);
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [content]);

  const handleSave = () => {
    saveMutation.mutate(content);
  };

  const handleClear = () => {
    if (confirm("Clear today's journal entry?")) {
      deleteMutation.mutate();
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#fef3f6] to-[#f7a5c1] p-4 font-sans relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-pink-300/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-rose-300/40 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-[390px] min-h-[600px] h-[min(100svh,700px)] bg-gradient-to-b from-[#fcdcec] to-[#ed9dc2] rounded-[40px] shadow-2xl border-[8px] border-[#f7a5c1] ring-1 ring-white/20 flex flex-col overflow-hidden">
        
        <div className="absolute inset-0 pointer-events-none z-0">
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

        <div className="relative z-10 flex flex-col p-4 flex-1 overflow-y-auto">
          
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center mt-4 mb-1"
          >
            <div className="relative w-full h-24 mb-2 rounded-2xl overflow-hidden">
              <img 
                src={forestArtwork} 
                alt="Enchanted Forest" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#fcdcec]/80 to-transparent" />
            </div>
            <h1 className="text-xl font-bold text-black tracking-wider uppercase drop-shadow-sm">Daily Journal</h1>
            <p className="text-black/70 text-xs font-medium flex items-center gap-1 mt-1">
              <Sparkles className="w-3 h-3" />
              Capture your thoughts
              <Sparkles className="w-3 h-3" />
            </p>
          </motion.div>

          <CardColorPicker
            isOpen={isColorPickerOpen}
            onToggle={() => setIsColorPickerOpen(!isColorPickerOpen)}
            selectedTheme={selectedTheme}
            onSelectTheme={setSelectedTheme}
          />

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`relative ${currentTheme.cardBg} backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col gap-3 mb-2 h-[50%] overflow-hidden mt-2`}
          >
            <SeasonalParticles particleCount={8} variant="dark" />
            
            <div className="flex justify-between items-baseline">
              <h2 className="text-black text-xs font-bold uppercase tracking-widest">Today's Journal</h2>
              <span className="text-black/70 text-xs">{formatDate(new Date())}</span>
            </div>

            <p className="text-black/70 text-sm italic">
              What do I want to remember from this moment?
            </p>

            <div className="flex-1 flex gap-2 min-h-0 overflow-hidden">
              <div className="bg-white/30 rounded-xl p-1.5 overflow-y-auto scrollbar-thin scrollbar-thumb-pink-300 scrollbar-track-transparent">
                <div className="flex flex-col gap-0.5">
                  {MOOD_OPTIONS.map((mood) => (
                    <button
                      key={mood.value}
                      onClick={() => handleMoodSelect(mood.value)}
                      disabled={moodMutation.isPending}
                      className={`flex items-center justify-center w-7 h-7 rounded-lg transition-all ${
                        moodEntry?.mood === mood.value
                          ? "bg-white shadow-md scale-110 ring-2 ring-pink-300"
                          : "hover:bg-white/50 hover:scale-105"
                      }`}
                      data-testid={`mood-${mood.value}`}
                      title={mood.label}
                    >
                      <span className="text-sm">{mood.emoji}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 relative min-h-0">
                {isLoading ? (
                  <div className="w-full h-full bg-white/95 rounded-xl flex items-center justify-center text-pink-600/50">
                    Loading...
                  </div>
                ) : (
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Type your thoughts here..."
                    className="w-full h-full bg-white/95 rounded-xl p-3 text-pink-900 placeholder:text-pink-400/60 resize-none focus:outline-none focus:ring-2 focus:ring-pink-300/50 shadow-inner text-sm leading-relaxed"
                    data-testid="journal-textarea"
                  />
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={saveMutation.isPending}
                className="flex-1 bg-gradient-to-br from-pink-100 to-pink-300 text-pink-900 rounded-full py-2 px-3 font-bold uppercase text-[10px] tracking-wide shadow-lg hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                data-testid="button-save-journal"
              >
                <Save className="w-3 h-3" />
                {saveMutation.isPending ? "Saving..." : "Save"}
              </button>
              <button
                onClick={handleClear}
                disabled={deleteMutation.isPending}
                className="bg-white/20 border border-white/30 text-white rounded-full py-2 px-3 font-bold uppercase text-[10px] tracking-wide hover:bg-white/30 active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                data-testid="button-clear-journal"
              >
                <Trash2 className="w-3 h-3" />
                Clear
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-[#d85a8c]/50 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex items-center gap-4"
          >
            <Moon className="w-6 h-6 text-pink-100 flex-shrink-0" />
            <div className="flex-1 flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-black uppercase tracking-wide">Sleep Quality</span>
                <span className="text-sm font-bold text-pink-800 bg-white/60 px-2.5 py-1 rounded-full" data-testid="text-sleep-value">
                  {moodEntry?.sleepQuality ?? 5}/10
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-pink-200">😴</span>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={moodEntry?.sleepQuality ?? 5}
                  onChange={(e) => handleSleepChange(parseInt(e.target.value))}
                  className="flex-1 h-2.5 appearance-none bg-white/40 rounded-full cursor-pointer accent-pink-500 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-br [&::-webkit-slider-thumb]:from-pink-200 [&::-webkit-slider-thumb]:to-pink-400 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white"
                  data-testid="slider-sleep-quality"
                />
                <span className="text-sm text-pink-200">✨</span>
              </div>
            </div>
          </motion.div>
        </div>
        
        <BottomMenu />
      </div>
    </div>
  );
}
