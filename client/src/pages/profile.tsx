import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, LogOut, Trash2, HelpCircle, Shield, ChevronRight, Settings, Leaf, Sun, CloudSnow, TreeDeciduous, X } from "lucide-react";
import forestArtwork from "@assets/2B103BD4-58A4-4BA2-9E5F-740CA266A6AF_1765079765528.png";
import BottomMenu from "@/components/BottomMenu";
import SeasonalParticles from "@/components/SeasonalParticles";
import { getStoredTheme, setStoredTheme, getThemeById } from "@/lib/cardThemes";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import type { Season } from "@/lib/seasonal";

const SEASONAL_THEMES = [
  {
    id: "spring",
    name: "Spring",
    icon: Leaf,
    colors: ["#fce7f3", "#fbcfe8", "#f9a8d4"],
    cardBg: "bg-gradient-to-br from-pink-400/40 to-rose-400/40",
  },
  {
    id: "summer",
    name: "Summer",
    icon: Sun,
    colors: ["#fef9c3", "#fde047", "#facc15"],
    cardBg: "bg-gradient-to-br from-yellow-400/40 to-amber-400/40",
  },
  {
    id: "autumn",
    name: "Autumn",
    icon: TreeDeciduous,
    colors: ["#fed7aa", "#fdba74", "#fb923c"],
    cardBg: "bg-gradient-to-br from-orange-400/40 to-amber-500/40",
  },
  {
    id: "winter",
    name: "Winter",
    icon: CloudSnow,
    colors: ["#e0f2fe", "#bae6fd", "#7dd3fc"],
    cardBg: "bg-gradient-to-br from-sky-400/40 to-blue-400/40",
  },
];

function getStoredSeason(): Season {
  if (typeof window !== 'undefined') {
    return (localStorage.getItem('seasonal-theme') as Season) || 'spring';
  }
  return 'spring';
}

function setStoredSeason(season: Season): void {
  localStorage.setItem('seasonal-theme', season);
}

export default function Profile() {
  const [selectedSeason, setSelectedSeason] = useState<Season>(() => getStoredSeason());
  const [selectedTheme] = useState(() => getStoredTheme("profile"));
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSeasonSelector, setShowSeasonSelector] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  
  const { user, isLoading, isAuthenticated } = useAuth();

  const currentTheme = getThemeById(selectedTheme);
  const currentSeason = SEASONAL_THEMES.find(s => s.id === selectedSeason) || SEASONAL_THEMES[0];

  useEffect(() => {
    setStoredSeason(selectedSeason);
    window.dispatchEvent(new CustomEvent('seasonChange', { detail: selectedSeason }));
  }, [selectedSeason]);

  const handleSeasonChange = (seasonId: string) => {
    setSelectedSeason(seasonId as Season);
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
            onClick={() => setShowSeasonSelector(!showSeasonSelector)}
            className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
            data-testid="button-season-selector"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center">
                <currentSeason.icon className="w-5 h-5 text-violet-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-black">Seasonal Theme</p>
                <p className="text-sm text-black/60">{currentSeason.name}</p>
              </div>
            </div>
            <ChevronRight className={cn("w-5 h-5 text-black/50 transition-transform", showSeasonSelector && "rotate-90")} />
          </button>
          
          {showSeasonSelector && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-4 pb-4"
            >
              <div className="grid grid-cols-2 gap-3">
                {SEASONAL_THEMES.map((season) => {
                  const Icon = season.icon;
                  return (
                    <button
                      key={season.id}
                      onClick={() => handleSeasonChange(season.id)}
                      className={cn(
                        "flex flex-col items-center gap-2 p-4 rounded-xl transition-all",
                        selectedSeason === season.id
                          ? "bg-white/60 ring-2 ring-violet-400"
                          : "bg-white/30 hover:bg-white/40"
                      )}
                      data-testid={`button-season-${season.id}`}
                    >
                      <div 
                        className="w-12 h-12 rounded-full flex items-center justify-center shadow-sm"
                        style={{ background: `linear-gradient(135deg, ${season.colors[0]}, ${season.colors[2]})` }}
                      >
                        <Icon className="w-6 h-6 text-black/70" />
                      </div>
                      <span className="text-sm font-medium text-black">{season.name}</span>
                    </button>
                  );
                })}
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
            onClick={() => setShowHelpModal(true)}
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
            onClick={() => setShowPrivacyModal(true)}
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

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className={cn("rounded-2xl backdrop-blur-sm border border-white/30 overflow-hidden", currentTheme.cardBg)}
        >
          <div className="p-4 border-b border-white/20">
            <h3 className="font-semibold text-black flex items-center gap-2">
              <User className="w-4 h-4" />
              Account
            </h3>
          </div>

          {isAuthenticated ? (
            <>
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
            </>
          ) : (
            <div className="p-4 text-center">
              <p className="text-sm text-black/60 mb-3">Sign in to manage your account</p>
              <button
                onClick={handleLogin}
                className={cn(
                  "px-5 py-2 rounded-full font-medium transition-all shadow-md text-sm",
                  `bg-gradient-to-r ${currentTheme.buttonGradient} ${currentTheme.buttonText}`
                )}
                data-testid="button-login-account"
              >
                Sign In
              </button>
            </div>
          )}
        </motion.div>
      </div>

      {showHelpModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-black">Help & Support</h3>
              <button onClick={() => setShowHelpModal(false)} className="p-1 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="space-y-4 text-black/80">
              <div>
                <h4 className="font-medium text-black mb-2">How do I use Fairy Notes?</h4>
                <p className="text-sm">Navigate between pages using the bottom menu. Each page has unique features to help you plan, track, and reflect.</p>
              </div>
              
              <div>
                <h4 className="font-medium text-black mb-2">How do I track my habits?</h4>
                <p className="text-sm">Go to the Habits page from the More menu. Tap on habits to mark them complete each day.</p>
              </div>
              
              <div>
                <h4 className="font-medium text-black mb-2">How do I change the seasonal theme?</h4>
                <p className="text-sm">Tap on "Seasonal Theme" in your Profile to choose between Spring, Summer, Autumn, or Winter themes.</p>
              </div>
              
              <div>
                <h4 className="font-medium text-black mb-2">Is my data saved?</h4>
                <p className="text-sm">Yes! Your data is automatically saved to the cloud. Sign in to sync across devices.</p>
              </div>
              
              <div>
                <h4 className="font-medium text-black mb-2">Need more help?</h4>
                <p className="text-sm">Contact us at support@fairynotes.app for additional assistance.</p>
              </div>
            </div>
            
            <button
              onClick={() => setShowHelpModal(false)}
              className="w-full mt-6 py-3 rounded-xl bg-violet-500 text-white font-medium hover:bg-violet-600 transition-colors"
              data-testid="button-close-help"
            >
              Got it!
            </button>
          </motion.div>
        </div>
      )}

      {showPrivacyModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-black">Privacy Settings</h3>
              <button onClick={() => setShowPrivacyModal(false)} className="p-1 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="space-y-4 text-black/80">
              <div>
                <h4 className="font-medium text-black mb-2">Your Data</h4>
                <p className="text-sm">All your journal entries, tasks, and personal data are stored securely in our database. We never share your personal information with third parties.</p>
              </div>
              
              <div>
                <h4 className="font-medium text-black mb-2">Data Storage</h4>
                <p className="text-sm">Your data is stored on secure servers and is only accessible to you when logged in.</p>
              </div>
              
              <div>
                <h4 className="font-medium text-black mb-2">Local Storage</h4>
                <p className="text-sm">Some preferences like your seasonal theme are stored locally on your device for a faster experience.</p>
              </div>
              
              <div>
                <h4 className="font-medium text-black mb-2">Delete Your Data</h4>
                <p className="text-sm">You can delete your account and all associated data at any time from your Profile settings.</p>
              </div>
              
              <div>
                <h4 className="font-medium text-black mb-2">Questions?</h4>
                <p className="text-sm">For privacy concerns, contact privacy@fairynotes.app</p>
              </div>
            </div>
            
            <button
              onClick={() => setShowPrivacyModal(false)}
              className="w-full mt-6 py-3 rounded-xl bg-violet-500 text-white font-medium hover:bg-violet-600 transition-colors"
              data-testid="button-close-privacy"
            >
              Close
            </button>
          </motion.div>
        </div>
      )}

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
