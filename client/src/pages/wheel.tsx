import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, RotateCcw } from "lucide-react";
import forestBackground from "@assets/5AD5FC9C-2D27-4591-AA7D-5F8F86432924_1764810278684.png";
import wheelImage from "@assets/EDFA9573-E8B2-4200-A6AE-1F6179E0A8CB_1764810278684.png";
import pointerImage from "@assets/D14C2AA3-9990-4932-8C48-487E3C2659A0_1764811660461.png";
import fairyImage from "@assets/2F10D1D6-80EC-4C3C-B92C-A6E4E09AF50A_1764729356450.png";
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
];

export default function Wheel() {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [showTip, setShowTip] = useState(false);
  const [currentTip, setCurrentTip] = useState("");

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
    }, 3500);
  };

  const closeTip = () => {
    setShowTip(false);
  };

  const spinAgain = () => {
    setShowTip(false);
    setTimeout(spinWheel, 200);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#8bc34a] to-[#4a7c31] p-4 font-sans relative overflow-hidden">
      
      <div className="relative w-full max-w-[390px] h-[100dvh] max-h-[720px] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#6b9b3a] ring-1 ring-white/20">
        
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${forestBackground})` }}
        />
        
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30" />

        <div className="relative z-10 flex flex-col items-center h-full pt-4">
          
          <div className="text-center mb-0">
            <h1 className="text-2xl font-bold text-white drop-shadow-lg" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
              Self-Care Wheel
            </h1>
            <p className="text-white/90 text-sm mt-1 drop-shadow-md">
              Tap to spin for a gentle nudge
            </p>
          </div>

          <div className="flex-1 flex items-center justify-center w-full px-4 mt-6">
            <div className="relative">
              <img 
                src={pointerImage}
                alt="Pointer"
                className="absolute z-20 w-24 h-16 object-contain drop-shadow-lg"
                style={{
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%) translateX(-138px)',
                }}
              />
              
              <motion.img
                src={wheelImage}
                alt="Self-Care Wheel"
                className="w-[280px] h-[280px] object-contain drop-shadow-2xl"
                animate={{ rotate: rotation }}
                transition={{
                  duration: 3.5,
                  ease: [0.23, 0.9, 0.26, 1.01],
                }}
                style={{ willChange: 'transform' }}
              />
            </div>
          </div>

          <div className="w-full px-6 pb-24 pt-2 flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-[100px] h-[100px] mb-2"
            >
              <img 
                src={fairyImage}
                alt="Fairy"
                className="w-full h-full object-contain drop-shadow-[0_5px_15px_rgba(0,0,0,0.3)]"
              />
            </motion.div>
            <motion.button
              onClick={spinWheel}
              disabled={isSpinning}
              whileTap={{ scale: 0.95 }}
              className="w-full py-3.5 rounded-full bg-gradient-to-br from-amber-100 to-amber-300 text-amber-900 shadow-lg flex items-center justify-center overflow-hidden transition-all duration-300 hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed border-2 border-amber-400/50"
              data-testid="button-spin-wheel"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              <span className="text-base font-bold uppercase tracking-wide">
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
              className="absolute inset-0 z-30 flex flex-col p-4"
              style={{
                backgroundImage: `url(${forestBackground})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
              
              <div className="relative z-10 flex flex-col h-full">
                <div className="text-center mb-6 pt-8">
                  <h2 className="text-xl font-bold text-white uppercase tracking-widest drop-shadow-lg">
                    Your Self-Care Tip
                  </h2>
                  <p className="text-white/90 text-sm mt-2 drop-shadow-md">
                    A little nudge of kindness just for you ✨
                  </p>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center gap-6">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="w-full max-w-[320px] bg-white/95 rounded-2xl p-6 shadow-2xl border-2 border-amber-200/50"
                  >
                    <div className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-4 flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      Today's Self-Care
                    </div>
                    <p className="text-gray-800 leading-relaxed" style={{ fontFamily: "'Caveat', 'Outfit', sans-serif", fontSize: "1.4rem" }}>
                      {currentTip}
                    </p>
                  </motion.div>

                  <div className="flex gap-3 mt-2">
                    <motion.button
                      onClick={spinAgain}
                      whileTap={{ scale: 0.95 }}
                      className="px-6 py-3 rounded-full bg-gradient-to-br from-amber-100 to-amber-300 text-amber-900 shadow-lg flex items-center gap-2 font-semibold text-sm uppercase tracking-wide border-2 border-amber-400/50"
                      data-testid="button-spin-again"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Spin Again
                    </motion.button>
                    <motion.button
                      onClick={closeTip}
                      whileTap={{ scale: 0.95 }}
                      className="px-6 py-3 rounded-full bg-gray-800/90 text-white shadow-lg flex items-center gap-2 font-semibold text-sm uppercase tracking-wide border border-white/20"
                      data-testid="button-close-tip"
                    >
                      <X className="w-4 h-4" />
                      Close
                    </motion.button>
                  </div>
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
