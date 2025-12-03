import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Save, Trash2, Sparkles, Palette } from "lucide-react";
import fairyImage from "@assets/IMG_9356_1764727971812.png";
import BottomMenu from "@/components/BottomMenu";
import FairyCustomizer from "@/components/FairyCustomizer";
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
    mutationFn: async (mood: string) => {
      const res = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: todayDate, mood }),
      });
      if (!res.ok) throw new Error("Failed to save mood");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mood", todayDate] });
      toast({ title: "Mood saved", description: "Your mood has been logged." });
    },
  });

  const handleMoodSelect = (mood: string) => {
    moodMutation.mutate(mood);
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
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#fce4ec] to-[#f48fb1] p-4 font-sans relative overflow-hidden">
      
      {/* Background Ambient Light */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-pink-300/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-rose-300/40 rounded-full blur-[120px]" />
      </div>

      {/* Phone Frame */}
      <div className="relative w-full max-w-[390px] h-[100dvh] max-h-[700px] bg-gradient-to-b from-[#f8bbd9] to-[#e985b3] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#f48fb1] ring-1 ring-white/20">
        
        {/* Decorative Sparkles */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(6)].map((_, i) => (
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
            className="flex flex-col items-center mt-2 mb-2"
          >
            <div className="relative w-28 h-28 mb-1">
              <div 
                className="absolute inset-0 rounded-full blur-3xl opacity-30"
                style={{ backgroundColor: customization?.glowColor || "#fce7f3" }}
              />
              {/* Dress color ring effect */}
              <motion.div
                className="absolute inset-2 rounded-full opacity-20"
                style={{ backgroundColor: customization?.dressColor || "#ec4899" }}
                animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.25, 0.15] }}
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
                      top: `${20 + Math.sin(i * 0.8) * 35}%`,
                      left: `${20 + Math.cos(i * 0.8) * 35}%`,
                      backgroundColor: customization?.wingColor || "#f9a8d4",
                      width: wingStyle === "sparkle" ? 10 : 8,
                      height: wingStyle === "sparkle" ? 10 : 8,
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
            <h1 className="text-xl font-bold text-black tracking-wider uppercase drop-shadow-sm">Daily Journal</h1>
            <p className="text-black/70 text-xs font-medium flex items-center gap-1 mt-1">
              <Sparkles className="w-3 h-3" />
              A cozy place for your thoughts
              <Sparkles className="w-3 h-3" />
            </p>
          </motion.div>

          {/* Mood Tracker */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-[#d85a8c]/40 backdrop-blur-md border border-white/20 rounded-2xl p-3 mb-2"
          >
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-black text-xs font-bold uppercase tracking-widest">How are you feeling?</h2>
              {moodEntry?.mood && (
                <span className="text-lg" data-testid="text-current-mood">
                  {MOOD_OPTIONS.find(m => m.value === moodEntry.mood)?.emoji}
                </span>
              )}
            </div>
            <div className="flex justify-between gap-1">
              {MOOD_OPTIONS.map((mood) => (
                <button
                  key={mood.value}
                  onClick={() => handleMoodSelect(mood.value)}
                  disabled={moodMutation.isPending}
                  className={`flex flex-col items-center p-2 rounded-xl transition-all ${
                    moodEntry?.mood === mood.value
                      ? "bg-white/40 shadow-md scale-110"
                      : "hover:bg-white/20 hover:scale-105"
                  }`}
                  data-testid={`mood-${mood.value}`}
                  title={mood.label}
                >
                  <span className="text-xl">{mood.emoji}</span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Journal Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex-1 bg-[#d85a8c]/40 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col gap-3 mb-16"
          >
            {/* Header */}
            <div className="flex justify-between items-baseline">
              <h2 className="text-black text-xs font-bold uppercase tracking-widest">Today's Journal</h2>
              <span className="text-black/70 text-xs">{formatDate(new Date())}</span>
            </div>

            {/* Prompt */}
            <p className="text-black/70 text-sm italic">
              What do I want to remember from this moment?
            </p>

            {/* Textarea */}
            <div className="flex-1 relative">
              {isLoading ? (
                <div className="w-full h-full bg-white/95 rounded-2xl flex items-center justify-center text-pink-600/50">
                  Loading...
                </div>
              ) : (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Type your thoughts here..."
                  className="w-full h-full min-h-[200px] bg-white/95 rounded-2xl p-4 text-pink-900 placeholder:text-pink-400/60 resize-none focus:outline-none focus:ring-2 focus:ring-pink-300/50 shadow-inner text-sm leading-relaxed"
                  data-testid="journal-textarea"
                />
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-2">
              <button
                onClick={handleSave}
                disabled={saveMutation.isPending}
                className="flex-1 bg-gradient-to-br from-pink-100 to-pink-300 text-pink-900 rounded-full py-3 px-4 font-bold uppercase text-xs tracking-wide shadow-lg hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                data-testid="button-save-journal"
              >
                <Save className="w-4 h-4" />
                {saveMutation.isPending ? "Saving..." : "Save"}
              </button>
              <button
                onClick={handleClear}
                disabled={deleteMutation.isPending}
                className="bg-white/20 border border-white/30 text-white rounded-full py-3 px-4 font-bold uppercase text-xs tracking-wide hover:bg-white/30 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                data-testid="button-clear-journal"
              >
                <Trash2 className="w-4 h-4" />
                Clear
              </button>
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
