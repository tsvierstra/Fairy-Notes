import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Palette, Send } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import lanternFairyImage from "@assets/B9C4D5A5-A667-4E26-B781-946EAA759688_1764805230864.png";
import floatingLanternImage from "@assets/4692997E-012F-40D6-B818-819B2ADE6326_1764810363528.png";
import BottomMenu from "@/components/BottomMenu";
import FairyCustomizer from "@/components/FairyCustomizer";
import type { FairyCustomization, Wish } from "@shared/schema";

function FloatingLantern({ wish, index }: { wish: Wish; index: number }) {
  const startX = 10 + (index % 5) * 18;
  const delay = index * 1.2;
  
  return (
    <motion.div
      initial={{ y: 400, x: startX, opacity: 0, scale: 0.4 }}
      animate={{ 
        y: -200, 
        x: startX + Math.sin(index * 1.5) * 25,
        opacity: [0, 1, 1, 0.8, 0],
        scale: [0.4, 0.9, 0.85, 0.8, 0.6]
      }}
      transition={{ 
        duration: 15,
        delay,
        ease: "easeOut",
        repeat: Infinity,
        repeatDelay: 6
      }}
      className="absolute pointer-events-none"
      style={{ left: `${startX}%` }}
    >
      <div className="relative w-[70px] h-[90px]">
        <img 
          src={floatingLanternImage} 
          alt="Floating Lantern" 
          className="w-full h-full object-contain drop-shadow-[0_0_20px_rgba(255,165,0,0.5)]"
        />
        
        <div className="absolute inset-0 flex items-center justify-center px-2 pt-2 pb-4">
          <div className="w-[70%] max-h-[55%] overflow-hidden flex items-center justify-center">
            <p 
              className="text-[8px] leading-tight text-center font-medium break-words"
              style={{ 
                color: 'rgba(80, 40, 0, 0.85)',
                textShadow: '0 0 4px rgba(255,200,100,0.6)',
                fontFamily: "'Caveat', 'Outfit', sans-serif",
                fontSize: '9px',
                lineHeight: '1.1',
                display: '-webkit-box',
                WebkitLineClamp: 4,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {wish.text.length > 60 ? wish.text.slice(0, 60) + '...' : wish.text}
            </p>
          </div>
        </div>
        
        <motion.div
          className="absolute -top-4 left-1/2 -translate-x-1/2 w-16 h-16 bg-amber-400/20 rounded-full blur-xl"
          animate={{ opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
      </div>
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
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#1a2f1a] to-[#0d1f0d] p-4 font-sans relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-emerald-900/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-green-900/30 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-[390px] h-[100dvh] max-h-[700px] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#2d4a2d] ring-1 ring-emerald-900/30">
        
        <div className="absolute inset-0 bg-gradient-to-b from-[#1e3d1e] via-[#162b16] to-[#0f1f0f]" />
        
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <svg className="absolute bottom-0 left-0 w-full h-[60%] opacity-40" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
            <path d="M0,300 L20,280 L30,300 L40,260 L50,300 L60,270 L70,300 L80,250 L90,300 L100,275 L110,300 L120,255 L130,300 L140,280 L150,300 L160,265 L170,300 L180,285 L190,300 L200,260 L210,300 L220,275 L230,300 L240,270 L250,300 L260,280 L270,300 L280,265 L290,300 L300,285 L310,300 L320,270 L330,300 L340,280 L350,300 L360,275 L370,300 L380,285 L390,300 L400,270 L400,300 Z" fill="#0d1a0d"/>
            <path d="M-10,300 L10,290 L25,300 L35,275 L50,300 L65,285 L80,300 L95,270 L110,300 L125,280 L140,300 L155,265 L170,300 L185,290 L200,300 L215,275 L230,300 L245,285 L260,300 L275,270 L290,300 L305,280 L320,300 L335,290 L350,300 L365,275 L380,300 L395,285 L410,300 Z" fill="#142414" opacity="0.7"/>
          </svg>
          
          <div className="absolute bottom-[15%] left-[5%] w-8 h-32 bg-gradient-to-t from-[#2d1f0f] to-[#1a1208] rounded-t-sm opacity-60" />
          <div className="absolute bottom-[15%] left-[5%] w-16 h-16 bg-[#1a3a1a] rounded-full blur-sm -translate-x-2 -translate-y-28 opacity-80" />
          
          <div className="absolute bottom-[15%] right-[8%] w-6 h-24 bg-gradient-to-t from-[#2d1f0f] to-[#1a1208] rounded-t-sm opacity-50" />
          <div className="absolute bottom-[15%] right-[8%] w-12 h-12 bg-[#1a3a1a] rounded-full blur-sm translate-x-1 -translate-y-20 opacity-70" />
        </div>
        
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.1, 0.4, 0.1] }}
              transition={{ duration: 3 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 3 }}
              className="absolute w-0.5 h-0.5 bg-yellow-200 rounded-full"
              style={{
                top: `${Math.random() * 60 + 5}%`,
                left: `${Math.random() * 90 + 5}%`,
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
              <img 
                src={lanternFairyImage} 
                alt="Lantern Fairy" 
                className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]"
              />
              <button
                onClick={() => setIsCustomizerOpen(true)}
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-white/90 rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-colors"
                data-testid="button-customize-fairy-lantern"
              >
                <Palette className="w-4 h-4 text-amber-600" />
              </button>
            </div>
            <h1 className="text-xl font-bold text-amber-100 tracking-wider uppercase drop-shadow-sm">Wishes</h1>
            <p className="text-amber-200/80 text-xs font-medium flex items-center gap-1 mt-1">
              <Flame className="w-3 h-3" />
              Release your hopes to the sky
              <Flame className="w-3 h-3" />
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative w-full bg-[#1a3020]/70 backdrop-blur-md border border-emerald-800/40 rounded-2xl p-4 flex flex-col items-center flex-1 mb-16 overflow-hidden"
          >
            <h2 className="text-amber-200 text-xs font-bold uppercase tracking-widest mb-3">Make a Wish</h2>

            <div className="w-full flex-1 flex flex-col">
              <div className="relative flex-1 mb-4">
                <textarea
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Write your wish here..."
                  className="w-full h-full min-h-[120px] bg-[#0d1a0d]/80 backdrop-blur rounded-xl p-4 text-amber-100 placeholder:text-amber-200/40 resize-none focus:outline-none focus:ring-2 focus:ring-amber-500/50 border border-emerald-900/50"
                  style={{ fontFamily: "'Caveat', 'Outfit', sans-serif", fontSize: "1.25rem" }}
                  maxLength={200}
                  data-testid="input-wish"
                />
                <span className="absolute bottom-2 right-3 text-xs text-amber-300/50">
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
              <div className="w-full mt-4 pt-3 border-t border-emerald-800/30">
                <p className="text-amber-200/60 text-xs text-center" data-testid="text-wish-count">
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
