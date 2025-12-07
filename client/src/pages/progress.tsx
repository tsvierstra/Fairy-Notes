import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Share2, Sparkles, Heart, Star, CheckCircle2, Book, Utensils, Flame, Wand2, Palette } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import BottomMenu from "@/components/BottomMenu";
import SeasonalParticles from "@/components/SeasonalParticles";
import FairyCustomizer from "@/components/FairyCustomizer";
import unicornImage from "@assets/F0FD6B55-6314-4446-AAF4-1DF3CCECC541_1765073021687.png";
import type { FairyCustomization } from "@shared/schema";

interface ProgressReport {
  completedTasks: number;
  totalTasks: number;
  totalWishes: number;
  totalHabitCompletions: number;
  journalEntryCount: number;
  totalMealsLogged: number;
  topMood: string | null;
  streak: number;
  generatedAt: string;
}

const moodEmojis: Record<string, string> = {
  happy: "😊",
  peaceful: "😌",
  grateful: "🥰",
  energetic: "⚡",
  tired: "😴",
  anxious: "😰",
  sad: "😢",
  frustrated: "😤",
};

export default function Progress() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  const { data: customization } = useQuery<FairyCustomization>({
    queryKey: ["fairy-customization", "progress"],
    queryFn: async () => {
      const res = await fetch("/api/fairy-customizations/progress");
      if (!res.ok) throw new Error("Failed to fetch customization");
      return res.json();
    },
  });

  const { data: report, isLoading } = useQuery<ProgressReport>({
    queryKey: ["progress-report"],
    queryFn: async () => {
      const res = await fetch("/api/progress-report");
      if (!res.ok) throw new Error("Failed to fetch progress report");
      return res.json();
    },
  });

  const handleShare = async () => {
    const shareText = `🧚 My Fairy Notes Progress 🧚\n\n` +
      `✅ Tasks completed: ${report?.completedTasks || 0}/${report?.totalTasks || 0}\n` +
      `🔥 Streak: ${report?.streak || 0} days\n` +
      `✨ Habits done: ${report?.totalHabitCompletions || 0}\n` +
      `📝 Journal entries: ${report?.journalEntryCount || 0}\n` +
      `🏮 Wishes made: ${report?.totalWishes || 0}\n` +
      `🍽️ Meals logged: ${report?.totalMealsLogged || 0}\n` +
      (report?.topMood ? `💜 Top mood: ${moodEmojis[report.topMood] || report.topMood}\n` : '') +
      `\n✨ Made with Fairy Notes ✨`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Fairy Notes Progress",
          text: shareText,
        });
        return;
      } catch (err) {
        // User cancelled or share failed, try clipboard
      }
    }
    
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
        alert("Progress copied to clipboard!");
      } else {
        // Fallback for older browsers
        const textArea = document.createElement("textarea");
        textArea.value = shareText;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
        alert("Progress copied to clipboard!");
      }
    } catch (err) {
      alert("Couldn't copy automatically. Here's your progress:\n\n" + shareText);
    }
  };

  const StatCard = ({ icon: Icon, label, value, color }: { icon: any; label: string; value: string | number; color: string }) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white/20 backdrop-blur-sm rounded-2xl p-3 flex flex-col items-center gap-1"
    >
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <span className="text-2xl font-bold text-black">{value}</span>
      <span className="text-xs text-black/70 text-center">{label}</span>
    </motion.div>
  );

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#f0e6fa] to-[#c4b5e8] p-4 font-sans relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-300/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-pink-300/40 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-[390px] min-h-[600px] h-[min(100svh,700px)] bg-gradient-to-b from-[#e8dff5] to-[#b8a5d8] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#d4c5eb] ring-1 ring-white/20 flex flex-col">
        
        <SeasonalParticles variant="light" />
        
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0.2, scale: 0.5 }}
              animate={{ opacity: [0.2, 0.8, 0.2], scale: [0.5, 1, 0.5] }}
              transition={{ duration: 3 + i * 0.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_8px_white]"
              style={{
                top: `${Math.random() * 80 + 10}%`,
                left: `${Math.random() * 80 + 10}%`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col items-center p-4 h-full overflow-y-auto pb-24">
          
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center mt-2 mb-4"
          >
            <div className="relative w-[88px] h-[88px] mb-2">
              <button
                onClick={() => setIsCustomizerOpen(true)}
                className="absolute -top-1 -right-8 z-20 p-1.5 bg-white/40 backdrop-blur-sm rounded-full hover:bg-white/60 transition-colors"
                data-testid="button-customize-progress"
              >
                <Palette className="w-4 h-4 text-purple-600" />
              </button>
              <div 
                className="absolute inset-0 rounded-full blur-2xl opacity-40"
                style={{ backgroundColor: customization?.glowColor || "#ede9fe" }}
              />
              <motion.div
                className="absolute inset-4 rounded-full opacity-40"
                style={{ backgroundColor: customization?.dressColor || "#a855f7" }}
                animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor: customization?.wingColor || "#c4b5fd",
                    top: `${50 + Math.sin(i * (2 * Math.PI / 8)) * 52}%`,
                    left: `${50 + Math.cos(i * (2 * Math.PI / 8)) * 52}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                  animate={{ scale: [0.5, 1, 0.5], opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
              <img
                src={unicornImage}
                alt="Unicorn"
                className="relative z-10 w-full h-full object-contain drop-shadow-lg"
                style={{ transform: 'scaleX(-1)' }}
              />
            </div>
            <h1 
              className="text-2xl font-bold"
              style={{ 
                fontFamily: "'Caveat', 'Outfit', sans-serif",
                background: 'linear-gradient(135deg, #d8b4fe, #a855f7, #7c3aed, #c084fc)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 2px 4px rgba(139,92,246,0.3))'
              }}
            >
              Your Progress Report
            </h1>
            <p className="text-black/60 text-sm mt-1">Share your magical journey!</p>
          </motion.div>

          {isLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-8 h-8 text-purple-500" />
              </motion.div>
            </div>
          ) : (
            <div ref={cardRef} className="w-full">
              {report?.streak && report.streak > 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-gradient-to-r from-orange-400 to-amber-400 rounded-2xl p-4 mb-4 flex items-center gap-3"
                >
                  <div className="w-12 h-12 bg-white/30 rounded-full flex items-center justify-center">
                    <Flame className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-xl">{report.streak} Day Streak!</p>
                    <p className="text-white/80 text-sm">Keep up the magic!</p>
                  </div>
                </motion.div>
              ) : null}

              <div className="grid grid-cols-3 gap-3 mb-4">
                <StatCard 
                  icon={CheckCircle2} 
                  label="Tasks Done" 
                  value={`${report?.completedTasks || 0}/${report?.totalTasks || 0}`}
                  color="bg-emerald-500"
                />
                <StatCard 
                  icon={Star} 
                  label="Habits" 
                  value={report?.totalHabitCompletions || 0}
                  color="bg-amber-500"
                />
                <StatCard 
                  icon={Book} 
                  label="Journal" 
                  value={report?.journalEntryCount || 0}
                  color="bg-pink-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <StatCard 
                  icon={Wand2} 
                  label="Wishes" 
                  value={report?.totalWishes || 0}
                  color="bg-purple-500"
                />
                <StatCard 
                  icon={Utensils} 
                  label="Meals" 
                  value={report?.totalMealsLogged || 0}
                  color="bg-teal-500"
                />
                <StatCard 
                  icon={Heart} 
                  label="Top Mood" 
                  value={report?.topMood ? (moodEmojis[report.topMood] || "💜") : "—"}
                  color="bg-rose-500"
                />
              </div>

              <motion.button
                onClick={handleShare}
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.02 }}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-3 px-6 rounded-2xl flex items-center justify-center gap-2 shadow-lg"
                data-testid="button-share-progress"
              >
                <Share2 className="w-5 h-5" />
                Share My Progress
              </motion.button>

              <p className="text-center text-black/50 text-xs mt-3">
                Tap to copy or share with friends!
              </p>
            </div>
          )}
        </div>

        <BottomMenu />
        
        <FairyCustomizer
          isOpen={isCustomizerOpen}
          onClose={() => setIsCustomizerOpen(false)}
          page="progress"
        />
      </div>
    </div>
  );
}
