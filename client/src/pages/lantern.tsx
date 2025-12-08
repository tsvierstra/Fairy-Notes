import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Send } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import lanternFairyImage from "@assets/B9C4D5A5-A667-4E26-B781-946EAA759688_1764805230864.png";
import floatingLanternImage from "@assets/4692997E-012F-40D6-B818-819B2ADE6326_1764810363528.png";
import nightSkyBackground from "@assets/D2071DD4-8D53-4226-AE05-30A7882978AC_1764810662532.png";
import BottomMenu from "@/components/BottomMenu";
import type { Wish } from "@shared/schema";

function BackgroundLantern({ delay, startX, size }: { delay: number; startX: number; size: number }) {
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ left: `${startX}%`, bottom: '-20%' }}
      initial={{ y: 0, opacity: 0 }}
      animate={{ 
        y: [0, -800],
        x: [0, Math.sin(delay) * 30, Math.cos(delay) * 20, 0],
        opacity: [0, 0.6, 0.6, 0],
      }}
      transition={{ 
        duration: 15 + delay * 2,
        delay: delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <div className="relative" style={{ width: size, height: size * 1.3 }}>
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-amber-500/20 rounded-full blur-xl"
          style={{ width: size * 0.8, height: size * 0.8 }}
          animate={{ opacity: [0.2, 0.4, 0.2], scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
        <img 
          src={floatingLanternImage} 
          alt="" 
          className="w-full h-full object-contain"
          style={{ filter: 'drop-shadow(0 0 15px rgba(255,165,0,0.5))' }}
        />
      </div>
    </motion.div>
  );
}

function FloatingLantern({ wish }: { wish: Wish; index?: number }) {
  return (
    <motion.div
      initial={{ y: 300, x: 0, opacity: 0, scale: 0.5 }}
      animate={{ 
        y: -400, 
        x: -80,
        opacity: [0, 1, 1, 0.9, 0],
        scale: [0.5, 1, 1, 0.95, 0.8]
      }}
      transition={{ 
        duration: 12,
        ease: "easeOut",
      }}
      className="pointer-events-none"
    >
      <div className="relative w-[100px] h-[130px] md:w-[115px] md:h-[150px]">
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-amber-500/30 rounded-full blur-2xl"
          animate={{ opacity: [0.3, 0.6, 0.3], scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
        <img 
          src={floatingLanternImage} 
          alt="Floating Lantern" 
          className="relative z-10 w-full h-full object-contain drop-shadow-[0_0_40px_rgba(255,165,0,0.7)]"
        />
        
        <div className="absolute inset-0 z-20 flex items-center justify-center px-3 pt-3 pb-5">
          <div className="w-[65%] max-h-[50%] overflow-hidden flex items-center justify-center">
            <p 
              className="text-center font-medium break-words"
              style={{ 
                color: 'rgba(60, 30, 0, 0.9)',
                textShadow: '0 0 6px rgba(255,200,100,0.7)',
                fontFamily: "'Caveat', 'Outfit', sans-serif",
                fontSize: '11px',
                lineHeight: '1.15',
                display: '-webkit-box',
                WebkitLineClamp: 4,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {wish.text.length > 50 ? wish.text.slice(0, 50) + '...' : wish.text}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Lantern() {
  const [wishText, setWishText] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [isLanternFlying, setIsLanternFlying] = useState(false);
  const queryClient = useQueryClient();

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
      setIsLanternFlying(true);
      setTimeout(() => {
        setIsLanternFlying(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      }, 10000);
    },
  });

  const handleSendWish = () => {
    if (wishText.trim()) {
      createWishMutation.mutate(wishText.trim());
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#2d3a5f] to-[#1a1f3a] p-4 font-sans relative overflow-hidden">

      <div className="relative w-full max-w-[390px] min-h-[100svh] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#3d4a6d] ring-1 ring-purple-900/30 flex flex-col">
        
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${nightSkyBackground})` }}
        />

        {/* Background floating lanterns */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-5">
          <BackgroundLantern delay={0} startX={15} size={35} />
          <BackgroundLantern delay={4} startX={75} size={28} />
          <BackgroundLantern delay={8} startX={45} size={32} />
          <BackgroundLantern delay={2} startX={85} size={25} />
          <BackgroundLantern delay={6} startX={25} size={30} />
        </div>

        <div className="absolute inset-0 overflow-hidden pointer-events-none z-20 flex items-center justify-center">
          {wishes.length > 0 && (
            <FloatingLantern key={wishes[0].id} wish={wishes[0]} index={0} />
          )}
        </div>

        <div className="relative z-10 flex flex-col items-center p-4 flex-1 overflow-y-auto">
          
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center mt-2 mb-2 md:mt-[20%]"
          >
            <div className="relative w-[10.8rem] h-[10.8rem] md:w-[12.4rem] md:h-[12.4rem] mb-1">
              <img 
                src={lanternFairyImage} 
                alt="Lantern Fairy" 
                className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]"
              />
            </div>
            <p className="text-purple-200/90 text-xs md:text-sm font-medium flex items-center gap-1 mt-1 drop-shadow-md">
              <Flame className="w-3 h-3 text-amber-400" />
              Release your hopes to the sky
              <Flame className="w-3 h-3 text-amber-400" />
            </p>
          </motion.div>

          <AnimatePresence>
          {!isLanternFlying && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.5 }}
            className="relative w-full rounded-2xl p-4 flex flex-col items-center flex-1 overflow-hidden"
          >
            <h2 className="text-purple-200 text-xs md:text-sm font-bold uppercase tracking-widest mb-3">Make a Wish</h2>

            <div className="w-full flex-1 flex flex-col">
              <div className="relative flex-1 mb-4">
                <textarea
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Write your wish here..."
                  className="w-full h-full min-h-[120px] bg-[#0d0f1a]/80 backdrop-blur rounded-xl p-4 text-purple-100 placeholder:text-purple-300/40 resize-none focus:outline-none focus:ring-2 focus:ring-amber-500/50 border border-purple-900/50"
                  style={{ fontFamily: "'Caveat', 'Outfit', sans-serif", fontSize: "1.25rem" }}
                  maxLength={200}
                  data-testid="input-wish"
                />
                <span className="absolute bottom-2 right-3 text-xs text-purple-300/50">
                  {wishText.length}/200
                </span>
              </div>

              <AnimatePresence>
                {showSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-center text-amber-200 text-sm mb-3 bg-amber-900/50 py-2 rounded-lg border border-amber-700/30"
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
                className="group relative w-full max-w-[240px] mx-auto py-3 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 text-amber-100 shadow-lg flex items-center justify-center overflow-hidden transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="button-send-wish"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-300/30 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]" />
                <Send className="w-4 h-4 mr-2" />
                <span className="text-sm font-bold uppercase tracking-wide">
                  {createWishMutation.isPending ? "Sending..." : "Release Wish"}
                </span>
              </motion.button>
            </div>

            {wishes.length > 0 && (
              <div className="w-full mt-4 pt-3 border-t border-purple-800/30">
                <p className="text-purple-200/60 text-xs text-center" data-testid="text-wish-count">
                  {wishes.length} wish{wishes.length !== 1 ? "es" : ""} floating in the sky
                </p>
              </div>
            )}
          </motion.div>
          )}
          </AnimatePresence>
        </div>

        <BottomMenu />
      </div>
    </div>
  );
}
