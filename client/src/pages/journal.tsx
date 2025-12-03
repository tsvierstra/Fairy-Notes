import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Save, Trash2, Sparkles, Palette, Moon } from "lucide-react";
import fairyImage from "@assets/IMG_9356_1764727971812.png";
import BottomMenu from "@/components/BottomMenu";
import FairyCustomizer from "@/components/FairyCustomizer";
import SeasonalParticles from "@/components/SeasonalParticles";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { FairyCustomization, MoodEntry } from "@shared/schema";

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
  const { toast } = useToast();
  const todayDate = getTodayDate();
  const [content, setContent] = useState("");
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  const { data: customization } = useQuery<FairyCustomization>({
    queryKey: ["fairy-customization", "journal"],
    queryFn: async () => {
      const res = await fetch("/api/fairy-customizations/journal");
      if (!res.ok) throw new Error("Failed to fetch customization");
      return res.json();
    },
  });

  // Fetch today's mood entry
  const { data: moodEntry } = useQuery<MoodEntry & { mood: string | null }>({
    queryKey: ["mood", todayDate],
    queryFn: async () => {
      const res = await fetch(`/api/mood/${todayDate}`);
      if (!res.ok) throw new Error("Failed to fetch mood");
      return res.json();
    },
  });

  // Save mood mutation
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
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["mood", todayDate] });
      if (variables.mood) {
        toast({ title: "Mood saved", description: "Your mood has been logged." });
      } else if (variables.sleepQuality !== undefined) {
        toast({ title: "Sleep logged", description: `Sleep quality: ${variables.sleepQuality}/10` });
      }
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

  // Fetch today's journal entry
  const { data: entry, isLoading } = useQuery({
    queryKey: ["journal", todayDate],
    queryFn: async () => {
      const res = await fetch(`/api/journal/${todayDate}`);
      if (!res.ok) throw new Error("Failed to fetch journal entry");
      return res.json();
    },
  });

  // Update local content when entry loads
  useEffect(() => {
    if (entry?.content) {
      setContent(entry.content);
    }
  }, [entry]);

  // Save mutation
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
      toast({ title: "Saved", description: "Your journal entry has been saved." });
    },
  });

  // Delete mutation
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
      toast({ title: "Cleared", description: "Your journal entry has been cleared." });
    },
  });

  // Auto-save with debounce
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
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#fde9f0] to-[#f7a5c1] p-4 font-sans relative overflow-hidden">
      
      {/* Background Ambient Light */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-pink-300/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-rose-300/40 rounded-full blur-[120px]" />
      </div>

      {/* Phone Frame */}
      <div className="relative w-full max-w-[390px] h-[100dvh] max-h-[700px] bg-gradient-to-b from-[#fac9e1] to-[#ed9dc2] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#f7a5c1] ring-1 ring-white/20">
        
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

        <div className="relative z-10 flex flex-col p-4 h-full">
          
          {/* Header Section */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center mt-8 mb-2"
          >
            <div className="relative w-28 h-28 mb-1">
              <div 
                className="absolute inset-0 rounded-full blur-2xl opacity-30"
                style={{ backgroundColor: customization?.glowColor || "#fce7f3" }}
              />
              {/* Dress color ring effect */}
              <motion.div
                className="absolute inset-7 rounded-full opacity-40"
                style={{ backgroundColor: customization?.dressColor || "#ec4899" }}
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
                      top: `${50 + Math.sin(i * (2 * Math.PI / 8)) * 50}%`,
                      left: `${50 + Math.cos(i * (2 * Math.PI / 8)) * 50}%`,
                      backgroundColor: customization?.wingColor || "#f9a8d4",
                      width: wingStyle === "sparkle" ? 7 : 5,
                      height: wingStyle === "sparkle" ? 7 : 5,
                      borderRadius: wingStyle === "dragonfly" ? "2px" : "50%",
                    }}
                    animate={{
                      opacity: [0.3, 1, 0.3],
                      scale: wingStyle === "sparkle" ? [0.3, 1.5, 0.3] : [0.5, 1.2, 0.5],
                      rotate: wingStyle === "dragonfly" ? [0, 180, 360] : 0,
                      boxShadow: [`0 0 4px ${customization?.wingColor || "#f9a8d4"}`, `0 0 12px ${customization?.wingColor || "#f9a8d4"}`, `0 0 4px ${customization?.wingColor || "#f9a8d4"}`],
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
                alt="Fairy" 
                className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)]"
              />
              {/* Edit button */}
              <button
                onClick={() => setIsCustomizerOpen(true)}
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-white/90 rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-colors"
                data-testid="button-customize-fairy-journal"
              >
                <Palette className="w-4 h-4 text-pink-600" />
              </button>
            </div>
          </motion.div>

          {/* Journal Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative bg-[#d85a8c]/40 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col gap-3 mb-2 h-[50%] overflow-hidden"
          >
            {/* Seasonal Particles on Card */}
            <SeasonalParticles particleCount={8} />
            
            {/* Header */}
            <div className="flex justify-between items-baseline">
              <h2 className="text-black text-xs font-bold uppercase tracking-widest">Today's Journal</h2>
              <span className="text-black/70 text-xs">{formatDate(new Date())}</span>
            </div>

            {/* Prompt */}
            <p className="text-black/70 text-sm italic">
              What do I want to remember from this moment?
            </p>

            {/* Textarea with vertical mood slider */}
            <div className="flex-1 flex gap-2 min-h-0 overflow-hidden">
              {/* Vertical Mood Slider */}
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

              {/* Textarea */}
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

            {/* Actions */}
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

          {/* Sleep Quality Slider - Below Card */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-[#d85a8c]/50 backdrop-blur-md border border-white/20 rounded-2xl p-3 flex items-center gap-3 mb-16"
          >
            <Moon className="w-5 h-5 text-pink-100 flex-shrink-0" />
            <div className="flex-1 flex flex-col gap-1">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-semibold text-black uppercase tracking-wide">Sleep Quality</span>
                <span className="text-xs font-bold text-pink-800 bg-white/60 px-2 py-0.5 rounded-full" data-testid="text-sleep-value">
                  {moodEntry?.sleepQuality ?? 5}/10
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-pink-200">😴</span>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={moodEntry?.sleepQuality ?? 5}
                  onChange={(e) => handleSleepChange(parseInt(e.target.value))}
                  className="flex-1 h-2 appearance-none bg-white/40 rounded-full cursor-pointer accent-pink-500 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-br [&::-webkit-slider-thumb]:from-pink-200 [&::-webkit-slider-thumb]:to-pink-400 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white"
                  data-testid="slider-sleep-quality"
                />
                <span className="text-xs text-pink-200">✨</span>
              </div>
            </div>
          </motion.div>
        </div>
        
        <BottomMenu />
      </div>

      <FairyCustomizer
        page="journal"
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
      />
    </div>
  );
}
