import { useState } from "react";
import { motion } from "framer-motion";
import { User, LogOut, Trash2, HelpCircle, Shield, Palette, ChevronRight, Settings } from "lucide-react";
import forestArtwork from "@assets/2B103BD4-58A4-4BA2-9E5F-740CA266A6AF_1765079765528.png";
import BottomMenu from "@/components/BottomMenu";
import SeasonalParticles from "@/components/SeasonalParticles";
import { CARD_THEMES, getStoredTheme, setStoredTheme, getThemeById } from "@/lib/cardThemes";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export default function Profile() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [selectedTheme, setSelectedTheme] = useState(() => getStoredTheme("profile"));
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showThemeSelector, setShowThemeSelector] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const currentTheme = getThemeById(selectedTheme);

  const handleThemeChange = (themeId: string) => {
    setSelectedTheme(themeId);
    setStoredTheme("profile", themeId);
    const allPages = ["calendar", "tasks", "journal", "tips", "food", "rest", "affirmations", "lantern", "wheel", "habits", "period", "progress"];
    allPages.forEach(page => setStoredTheme(page, themeId));
  };

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      const res = await fetch("/api/auth/user", { method: "DELETE" });
      if (res.ok) {
        window.location.href = "/";
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.message || "Failed to delete account. Please try again.");
      }
    } catch (error) {
      console.error("Failed to delete account:", error);
      alert("Failed to delete account. Please try again.");
    } finally {
      setDeletingAccount(false);
      setShowDeleteConfirm(false);
    }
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

      <div className="flex-1 overflow-y-auto relative z-10 p-4 pb-24">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-4"
        >
          <h1 className="text-2xl font-bold text-black drop-shadow-sm font-['Caveat']">
            Profile & Settings
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={cn("rounded-2xl p-4 mb-4 backdrop-blur-sm border border-white/30", currentTheme.cardBg)}
        >
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 border-3 border-violet-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : isAuthenticated && user ? (
            <div className="flex items-center gap-4">
              {user.profileImageUrl ? (
                <img
                  src={user.profileImageUrl}
                  alt="Profile"
                  className="w-16 h-16 rounded-full border-2 border-white/50 shadow-lg"
                  data-testid="img-profile"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-white/60 flex items-center justify-center border-2 border-white/50 shadow-lg">
                  <User className="w-8 h-8 text-violet-600" />
                </div>
              )}
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-black" data-testid="text-username">
                  {user.firstName && user.lastName 
                    ? `${user.firstName} ${user.lastName}` 
                    : user.firstName || "Fairy Friend"}
                </h2>
                <p className="text-sm text-black/70" data-testid="text-email">
                  {user.email || "No email provided"}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="w-20 h-20 rounded-full bg-white/60 flex items-center justify-center mx-auto mb-3 border-2 border-white/50 shadow-lg">
                <User className="w-10 h-10 text-violet-600" />
              </div>
              <p className="text-black/70 mb-4">Sign in to save your data across devices</p>
              <button
                onClick={handleLogin}
                className={cn(
                  "px-6 py-2.5 rounded-full font-medium transition-all shadow-lg",
                  `bg-gradient-to-r ${currentTheme.buttonGradient} ${currentTheme.buttonText}`
                )}
                data-testid="button-login"
              >
                Sign In with Replit
              </button>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={cn("rounded-2xl backdrop-blur-sm border border-white/30 overflow-hidden mb-4", currentTheme.cardBg)}
        >
          <button
            onClick={() => setShowThemeSelector(!showThemeSelector)}
            className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
            data-testid="button-theme-selector"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center">
                <Palette className="w-5 h-5 text-violet-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-black">Color Theme</p>
                <p className="text-sm text-black/60">{currentTheme.name}</p>
              </div>
            </div>
            <ChevronRight className={cn("w-5 h-5 text-black/50 transition-transform", showThemeSelector && "rotate-90")} />
          </button>
          
          {showThemeSelector && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-4 pb-4"
            >
              <div className="grid grid-cols-3 gap-2">
                {CARD_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => handleThemeChange(theme.id)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-3 rounded-xl transition-all",
                      selectedTheme === theme.id
                        ? "bg-white/60 ring-2 ring-violet-400"
                        : "bg-white/30 hover:bg-white/40"
                    )}
                    data-testid={`button-theme-${theme.id}`}
                  >
                    <div className="flex gap-1">
                      {theme.preview.map((color, i) => (
                        <div
                          key={i}
                          className="w-4 h-4 rounded-full shadow-sm"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-medium text-black">{theme.name}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={cn("rounded-2xl backdrop-blur-sm border border-white/30 overflow-hidden mb-4", currentTheme.cardBg)}
        >
          <div className="p-4 border-b border-white/20">
            <h3 className="font-semibold text-black flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Settings
            </h3>
          </div>

          <button
            className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors border-b border-white/10"
            data-testid="button-help"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center">
                <HelpCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-black">Help & Support</p>
                <p className="text-sm text-black/60">FAQs and contact info</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-black/50" />
          </button>

          <button
            className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
            data-testid="button-privacy"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center">
                <Shield className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-black">Privacy Settings</p>
                <p className="text-sm text-black/60">Manage your data</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-black/50" />
          </button>
        </motion.div>

        {isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className={cn("rounded-2xl backdrop-blur-sm border border-white/30 overflow-hidden", currentTheme.cardBg)}
          >
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors border-b border-white/10"
              data-testid="button-logout"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center">
                  <LogOut className="w-5 h-5 text-orange-600" />
                </div>
                <p className="font-medium text-black">Sign Out</p>
              </div>
            </button>

            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full flex items-center justify-between p-4 hover:bg-red-500/10 transition-colors"
              data-testid="button-delete-account"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-red-600">Delete Account</p>
                  <p className="text-sm text-black/60">Permanently remove your data</p>
                </div>
              </div>
            </button>
          </motion.div>
        )}
      </div>

      {showDeleteConfirm && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl"
          >
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-center text-black mb-2">
              Delete Account?
            </h3>
            <p className="text-black/70 text-center mb-6">
              This will permanently delete your account and all your data. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 rounded-xl bg-gray-100 text-black font-medium hover:bg-gray-200 transition-colors"
                data-testid="button-cancel-delete"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deletingAccount}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white font-medium hover:bg-red-600 transition-colors disabled:opacity-50"
                data-testid="button-confirm-delete"
              >
                {deletingAccount ? "Deleting..." : "Delete"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <BottomMenu />
    </div>
  );
}
