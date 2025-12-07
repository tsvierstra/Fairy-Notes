import { useEffect } from "react";
import { motion } from "framer-motion";
import { Sparkles, LogIn } from "lucide-react";
import forestArtwork from "@assets/2B103BD4-58A4-4BA2-9E5F-740CA266A6AF_1765079765528.png";
import SeasonalParticles from "@/components/SeasonalParticles";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";

export default function Login() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation("/");
    }
  }, [isLoading, isAuthenticated, setLocation]);

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="w-full min-h-[600px] h-[min(100svh,700px)] max-w-[390px] mx-auto flex flex-col relative overflow-hidden bg-gradient-to-b from-violet-300/50 to-violet-500/60">
      <div className="absolute inset-0 z-0">
        <img
          src={forestArtwork}
          alt="Forest"
          className="w-full h-full object-cover opacity-70"
        />
        <SeasonalParticles />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative z-10 p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white/90 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/50 max-w-sm w-full text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-400 to-pink-400 flex items-center justify-center mx-auto mb-6 shadow-lg"
          >
            <Sparkles className="w-10 h-10 text-white" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-bold text-black mb-2 font-['Caveat']"
          >
            Welcome to Fairy Notes
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-black/70 mb-6"
          >
            Sign in to access your magical planner
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-4"
          >
            <button
              onClick={handleLogin}
              className="w-full py-3 px-6 rounded-full bg-gradient-to-r from-violet-500 to-pink-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
              data-testid="button-login"
            >
              <LogIn className="w-5 h-5" />
              Sign In with Replit
            </button>

            <p className="text-xs text-black/50">
              By signing in, you agree to our terms of service and privacy policy
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-6 pt-6 border-t border-black/10"
          >
            <h3 className="text-sm font-medium text-black mb-3">What you get:</h3>
            <ul className="text-sm text-black/70 space-y-2 text-left">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                Daily affirmations & journal
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                Task planner & habit tracker
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                Period & food tracking
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Wishes, self-care wheel & more
              </li>
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
