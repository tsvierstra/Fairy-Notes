import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Palette, Send } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import lanternFairyImage from "@assets/B9C4D5A5-A667-4E26-B781-946EAA759688_1764805230864.png";
import BottomMenu from "@/components/BottomMenu";
import FairyCustomizer from "@/components/FairyCustomizer";
import SeasonalParticles from "@/components/SeasonalParticles";
import type { FairyCustomization, Wish } from "@shared/schema";

function FloatingLantern({ wish, index }: { wish: Wish; index: number }) {
  const startX = 20 + (index % 5) * 15;
  const delay = index * 0.8;
  
  return (
    <motion.div
      initial={{ y: 300, x: startX, opacity: 0, scale: 0.3 }}
      animate={{ 
        y: -150, 
        x: startX + Math.sin(index) * 30,
        opacity: [0, 1, 1, 0],
        scale: [0.3, 1, 1, 0.8]
      }}
      transition={{ 
        duration: 12,
        delay,
        ease: "easeOut",
        repeat: Infinity,
        repeatDelay: 8
      }}
      className="absolute pointer-events-none"
      style={{ left: `${startX}%` }}
    >
      <div className="relative">
        <div className="w-10 h-14 bg-gradient-to-b from-amber-200 to-amber-400 rounded-t-lg rounded-b-xl shadow-lg relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-orange-500/40 to-transparent" />
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-2 h-3 bg-amber-100 rounded-full blur-sm animate-pulse" />
        </div>
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-1 bg-amber-700 rounded-full" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-amber-600" />
        <motion.div
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-12 bg-amber-400/30 rounded-full blur-xl"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </div>
      <p className="text-[8px] text-amber-100 text-center mt-1 max-w-[60px] truncate font-medium drop-shadow">
        {wish.text.slice(0, 20)}...
      </p>
    </motion.div>
  );
}

export default function Lantern() {
  const [wishText, setWishText] = useState("");
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const queryClient = useQueryClient();

  const { data: customization } = useQuery<FairyCustomization>({
    queryKey: ["fairy-customization", "lantern"],
    queryFn: async () => {
      const res = await fetch("/api/fairy-customizations/lantern");
      if (!res.ok) throw new Error("Failed to fetch customization");
      return res.json();
    },
  });

  const { data: wishes = [] } = useQuery<Wish[]>({
    queryKey: ["wishes"],
    queryFn: async () => {
      const res = await fetch("/api/wishes");
      if (!res.ok) throw new Error("Failed to fetch wishes");
      return res.json();
    },
  });

  const createWishMutation = useMutation({
    mutationFn: async (text: string) => {
      const res = await apiRequest("POST", "/api/wishes", {
        text,
        createdAt: new Date().toISOString(),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishes"] });
      setWishText("");
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    },
  });

  const handleSendWish = () => {
    if (wishText.trim()) {
      createWishMutation.mutate(wishText.trim());
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#faf5f0] to-[#e8c89e] p-4 font-sans relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-amber-300/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-orange-300/40 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-[390px] h-[100dvh] max-h-[700px] bg-gradient-to-b from-[#f0e4d4] to-[#c9a066] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#e8c89e] ring-1 ring-white/20">
        
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0.2, scale: 0.5 }}
              animate={{ opacity: [0.2, 0.8, 0.2], scale: [0.5, 1, 0.5] }}
              transition={{ duration: 3 + i, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-1 h-1 bg-amber-200 rounded-full shadow-[0_0_8px_#fbbf24]"
              style={{
                top: `${Math.random() * 80 + 10}%`,
                left: `${Math.random() * 80 + 10}%`,
              }}
            />
          ))}
        </div>

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {wishes.slice(0, 6).map((wish, index) => (
            <FloatingLantern key={wish.id} wish={wish} index={index} />
          ))}
        </div>

        <div className="relative z-10 flex flex-col items-center p-4 h-full">
          
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center mt-2 mb-2"
          >
            <div className="relative w-[8rem] h-[8rem] mb-1">
              <div 
                className="absolute inset-0 rounded-full blur-2xl opacity-30"
                style={{ backgroundColor: customization?.glowColor || "#fbbf24" }}
              />
              <motion.div
                className="absolute inset-7 rounded-full opacity-40"
                style={{ backgroundColor: customization?.dressColor || "#f59e0b" }}
                animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    top: `${50 + Math.sin(i * (2 * Math.PI / 8)) * 52}%`,
                    left: `${50 + Math.cos(i * (2 * Math.PI / 8)) * 52}%`,
                    backgroundColor: customization?.wingColor || "#fcd34d",
                    width: 6,
                    height: 6,
                  }}
                  animate={{
                    opacity: [0.3, 1, 0.3],
                    scale: [0.5, 1.2, 0.5],
                    boxShadow: [`0 0 4px ${customization?.wingColor || "#fcd34d"}`, `0 0 12px ${customization?.wingColor || "#fcd34d"}`, `0 0 4px ${customization?.wingColor || "#fcd34d"}`],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.25,
                    ease: "easeInOut",
                  }}
                />
              ))}
              <img 
                src={lanternFairyImage} 
                alt="Lantern Fairy" 
                className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)]"
              />
              <button
                onClick={() => setIsCustomizerOpen(true)}
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-white/90 rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-colors"
                data-testid="button-customize-fairy-lantern"
              >
                <Palette className="w-4 h-4 text-amber-600" />
              </button>
            </div>
            <h1 className="text-xl font-bold text-black tracking-wider uppercase drop-shadow-sm">Wishes</h1>
            <p className="text-black/70 text-xs font-medium flex items-center gap-1 mt-1">
              <Flame className="w-3 h-3" />
              Release your hopes to the sky
              <Flame className="w-3 h-3" />
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative w-full bg-[#b8860b]/40 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col items-center flex-1 mb-16 overflow-hidden"
          >
            <SeasonalParticles particleCount={8} />
            
            <h2 className="text-black text-xs font-bold uppercase tracking-widest mb-3">Make a Wish</h2>

            <div className="w-full flex-1 flex flex-col">
              <div className="relative flex-1 mb-4">
                <textarea
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Write your wish here..."
                  className="w-full h-full min-h-[120px] bg-white/80 backdrop-blur rounded-xl p-4 text-amber-900 placeholder:text-amber-600/50 resize-none focus:outline-none focus:ring-2 focus:ring-amber-400 border border-amber-200"
                  style={{ fontFamily: "'Caveat', 'Outfit', sans-serif", fontSize: "1.25rem" }}
                  maxLength={200}
                  data-testid="input-wish"
                />
                <span className="absolute bottom-2 right-3 text-xs text-amber-600/60">
                  {wishText.length}/200
                </span>
              </div>

              <AnimatePresence>
                {showSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-center text-amber-800 text-sm mb-3 bg-amber-100/80 py-2 rounded-lg"
                    data-testid="status-wish-success"
                  >
                    Your wish has been released to the sky!
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                onClick={handleSendWish}
                disabled={!wishText.trim() || createWishMutation.isPending}
                whileTap={{ scale: 0.95 }}
                className="group relative w-full max-w-[240px] mx-auto py-3 rounded-full bg-gradient-to-br from-amber-100 to-amber-400 text-amber-900 shadow-lg flex items-center justify-center overflow-hidden transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="button-send-wish"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]" />
                <Send className="w-4 h-4 mr-2" />
                <span className="text-sm font-bold uppercase tracking-wide">
                  {createWishMutation.isPending ? "Sending..." : "Release Wish"}
                </span>
              </motion.button>
            </div>

            {wishes.length > 0 && (
              <div className="w-full mt-4 pt-3 border-t border-white/20">
                <p className="text-black/60 text-xs text-center" data-testid="text-wish-count">
                  {wishes.length} wish{wishes.length !== 1 ? "es" : ""} floating in the sky
                </p>
              </div>
            )}
          </motion.div>
        </div>

        <BottomMenu />
      </div>

      <FairyCustomizer
        page="lantern"
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
      />
    </div>
  );
}
