import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, RotateCcw } from "lucide-react";
import wheelFairyImage from "@assets/16A47D69-F8F3-425E-A958-2A23547003F7_1764808286252.png";
import BottomMenu from "@/components/BottomMenu";

const tips = [
  "Take three slow, deep breaths. On each exhale, imagine tension melting out of your shoulders.",
  "Drink a glass of water and stretch your neck and back. Your body is asking for a little kindness.",
  "Send a kind message to a friend or loved one. Connection is self-care too.",
  "Step outside for two minutes. Notice the sky, the air on your skin, and one tiny beautiful thing.",
  "Write down one worry and one thing you're grateful for. Both are allowed to exist at the same time.",
  "Choose one small task you've been avoiding and do just five minutes of it.",
  "Rest your eyes: put your phone down for five minutes and simply breathe.",
  "Do something cozy—wrap up in a blanket, light a candle, or make a warm drink.",
  "Say one kind thing to yourself out loud, as if you were speaking to a dear friend.",
  "Move your body gently for a few minutes: stretch, sway, or walk around the room.",
  "Declutter one tiny spot to give your mind a bit more space.",
  "Ask yourself: What do I need right now—comfort, support, or rest? Then give yourself a small piece of it."
];

export default function Wheel() {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [showTip, setShowTip] = useState(false);
  const [currentTip, setCurrentTip] = useState("");
  const wheelRef = useRef<HTMLDivElement>(null);

  const spinWheel = () => {
    if (isSpinning) return;
    
    setIsSpinning(true);
    setShowTip(false);
    
    const randomSlot = Math.floor(Math.random() * tips.length);
    const extraTurns = 5 + Math.floor(Math.random() * 3);
    const slotDegrees = 360 / tips.length;
    const newRotation = rotation + (extraTurns * 360) + (randomSlot * slotDegrees);
    
    setRotation(newRotation);
    
    setTimeout(() => {
      setCurrentTip(tips[randomSlot]);
      setShowTip(true);
      setIsSpinning(false);
    }, 3000);
  };

  const closeTip = () => {
    setShowTip(false);
  };

  const spinAgain = () => {
    setShowTip(false);
    setTimeout(spinWheel, 200);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#4a7c6f] to-[#2d5a4e] p-4 font-sans relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-emerald-400/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-teal-400/20 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-[390px] h-[100dvh] max-h-[700px] bg-gradient-to-b from-[#5a9a8a] to-[#3d6b5e] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#4a8a7a] ring-1 ring-white/20">
        
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
              className="absolute w-1 h-1 bg-yellow-200 rounded-full shadow-[0_0_6px_#fef08a]"
              style={{
                top: `${Math.random() * 40 + 5}%`,
                left: `${Math.random() * 80 + 10}%`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col items-center h-full">
          
          <div className="relative w-full flex-1 flex items-center justify-center overflow-hidden">
            <img 
              src={wheelFairyImage} 
              alt="Self-Care Wheel Fairy" 
              className="w-full h-full object-contain object-center"
            />
            
            <div 
              ref={wheelRef}
              className="absolute"
              style={{
                width: '42%',
                height: '42%',
                top: '32%',
                left: '35%',
                transition: isSpinning ? 'transform 3s cubic-bezier(0.23, 0.9, 0.26, 1.01)' : 'none',
                transform: `rotate(${rotation}deg)`,
              }}
            />
          </div>

          <div className="w-full px-6 pb-20 pt-2">
            <p className="text-white/80 text-xs text-center mb-3">
              <Sparkles className="w-3 h-3 inline mr-1" />
              Tap to spin and reveal a gentle self-care nudge
              <Sparkles className="w-3 h-3 inline ml-1" />
            </p>
            
            <motion.button
              onClick={spinWheel}
              disabled={isSpinning}
              whileTap={{ scale: 0.95 }}
              className="w-full py-3 rounded-full bg-gradient-to-br from-pink-100 to-pink-300 text-pink-900 shadow-lg flex items-center justify-center overflow-hidden transition-all duration-300 hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed"
              data-testid="button-spin-wheel"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              <span className="text-sm font-bold uppercase tracking-wide">
                {isSpinning ? "Spinning..." : "Tap to Spin"}
              </span>
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {showTip && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 bg-gradient-to-b from-[#5a7a9a]/98 to-[#3d4a6b]/98 flex flex-col p-4"
            >
              <div className="text-center mb-4 pt-4">
                <h2 className="text-lg font-bold text-white uppercase tracking-widest">Your Fairy Tip</h2>
                <p className="text-white/80 text-xs mt-1">A little nudge of kindness just for you</p>
              </div>

              <div className="flex-1 flex flex-col items-center justify-center gap-4">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="w-full max-w-[320px] bg-white/95 rounded-2xl p-5 shadow-2xl"
                >
                  <div className="text-xs font-bold uppercase tracking-widest text-purple-600 mb-3">
                    Today's Self-Care
                  </div>
                  <p className="text-gray-800 text-base leading-relaxed" style={{ fontFamily: "'Caveat', 'Outfit', sans-serif", fontSize: "1.3rem" }}>
                    {currentTip}
                  </p>
                </motion.div>

                <div className="flex gap-3 mt-4">
                  <motion.button
                    onClick={spinAgain}
                    whileTap={{ scale: 0.95 }}
                    className="px-5 py-2.5 rounded-full bg-gradient-to-br from-pink-100 to-pink-300 text-pink-900 shadow-lg flex items-center gap-2 font-semibold text-sm uppercase tracking-wide"
                    data-testid="button-spin-again"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Spin Again
                  </motion.button>
                  <motion.button
                    onClick={closeTip}
                    whileTap={{ scale: 0.95 }}
                    className="px-5 py-2.5 rounded-full bg-gray-800/90 text-white shadow-lg flex items-center gap-2 font-semibold text-sm uppercase tracking-wide"
                    data-testid="button-close-tip"
                  >
                    <X className="w-4 h-4" />
                    Close
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <BottomMenu />
      </div>
    </div>
  );
}
