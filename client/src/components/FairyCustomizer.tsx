import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Palette, Sparkles, Check } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { FairyCustomization } from "@shared/schema";

interface FairyCustomizerProps {
  page: "affirmations" | "tasks" | "journal" | "calendar" | "tips";
  isOpen: boolean;
  onClose: () => void;
}

const defaultColors: Record<string, { dress: string; wing: string; glow: string }> = {
  affirmations: { dress: "#0fa5b8", wing: "#67e8f9", glow: "#b2f5ea" },
  tasks: { dress: "#8b5cf6", wing: "#c4b5fd", glow: "#ede9fe" },
  journal: { dress: "#ec4899", wing: "#f9a8d4", glow: "#fce7f3" },
  calendar: { dress: "#06b6d4", wing: "#67e8f9", glow: "#cffafe" },
  tips: { dress: "#eab308", wing: "#fde047", glow: "#fef9c3" },
};

const wingStyles = [
  { id: "butterfly", name: "Butterfly", icon: "🦋" },
  { id: "dragonfly", name: "Dragonfly", icon: "🪽" },
  { id: "sparkle", name: "Sparkle", icon: "✨" },
];

const colorPresets = {
  dress: [
    "#0fa5b8", "#8b5cf6", "#ec4899", "#06b6d4", "#eab308",
    "#f97316", "#10b981", "#ef4444", "#3b82f6", "#84cc16",
  ],
  wing: [
    "#67e8f9", "#c4b5fd", "#f9a8d4", "#a7f3d0", "#fde047",
    "#fed7aa", "#a5f3fc", "#fecaca", "#bfdbfe", "#d9f99d",
  ],
  glow: [
    "#ffffff", "#b2f5ea", "#ede9fe", "#fce7f3", "#cffafe",
    "#fef9c3", "#ffedd5", "#dcfce7", "#fee2e2", "#dbeafe",
  ],
};

export default function FairyCustomizer({ page, isOpen, onClose }: FairyCustomizerProps) {
  const queryClient = useQueryClient();
  const defaults = defaultColors[page];
  
  const [dressColor, setDressColor] = useState(defaults.dress);
  const [wingColor, setWingColor] = useState(defaults.wing);
  const [glowColor, setGlowColor] = useState(defaults.glow);
  const [wingStyle, setWingStyle] = useState<"butterfly" | "dragonfly" | "sparkle">("butterfly");
  const [activeTab, setActiveTab] = useState<"dress" | "wing" | "glow">("dress");

  const { data: customization } = useQuery<FairyCustomization>({
    queryKey: ["fairy-customization", page],
    queryFn: async () => {
      const res = await fetch(`/api/fairy-customizations/${page}`);
      if (!res.ok) throw new Error("Failed to fetch customization");
      return res.json();
    },
  });

  useEffect(() => {
    if (customization) {
      setDressColor(customization.dressColor);
      setWingColor(customization.wingColor);
      setGlowColor(customization.glowColor);
      setWingStyle(customization.wingStyle as "butterfly" | "dragonfly" | "sparkle");
    }
  }, [customization]);

  const saveMutation = useMutation({
    mutationFn: async (data: { page: string; dressColor: string; wingColor: string; wingStyle: string; glowColor: string }) => {
      const res = await fetch("/api/fairy-customizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save customization");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fairy-customization", page] });
      queryClient.invalidateQueries({ queryKey: ["fairy-customizations"] });
      onClose();
    },
  });

  const handleSave = () => {
    saveMutation.mutate({
      page,
      dressColor,
      wingColor,
      wingStyle,
      glowColor,
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-3xl p-5 w-full max-w-[340px] shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-purple-600" />
              <h2 className="text-lg font-bold text-gray-800">Customize Fairy</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              data-testid="button-close-customizer"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="flex gap-2 mb-4">
            {(["dress", "wing", "glow"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab
                    ? "bg-purple-100 text-purple-700"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
                data-testid={`tab-${tab}`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <div className="mb-4">
            <div className="grid grid-cols-5 gap-2">
              {colorPresets[activeTab].map((color) => (
                <button
                  key={color}
                  onClick={() => {
                    if (activeTab === "dress") setDressColor(color);
                    else if (activeTab === "wing") setWingColor(color);
                    else setGlowColor(color);
                  }}
                  className={`w-10 h-10 rounded-xl border-2 transition-all ${
                    (activeTab === "dress" && dressColor === color) ||
                    (activeTab === "wing" && wingColor === color) ||
                    (activeTab === "glow" && glowColor === color)
                      ? "border-purple-500 scale-110 shadow-lg"
                      : "border-transparent hover:scale-105"
                  }`}
                  style={{ backgroundColor: color }}
                  data-testid={`color-${activeTab}-${color.replace("#", "")}`}
                >
                  {((activeTab === "dress" && dressColor === color) ||
                    (activeTab === "wing" && wingColor === color) ||
                    (activeTab === "glow" && glowColor === color)) && (
                    <Check className="w-4 h-4 text-white mx-auto drop-shadow-md" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Wing Style</h3>
            <div className="flex gap-2">
              {wingStyles.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setWingStyle(style.id as "butterfly" | "dragonfly" | "sparkle")}
                  className={`flex-1 py-2 px-3 rounded-xl flex flex-col items-center gap-1 transition-all ${
                    wingStyle === style.id
                      ? "bg-purple-100 border-2 border-purple-400"
                      : "bg-gray-100 border-2 border-transparent hover:bg-gray-200"
                  }`}
                  data-testid={`wing-style-${style.id}`}
                >
                  <span className="text-lg">{style.icon}</span>
                  <span className="text-xs font-medium">{style.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4 mb-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2 text-center">Preview</h3>
            <div className="relative w-20 h-20 mx-auto">
              <div
                className="absolute inset-0 rounded-full blur-xl opacity-50"
                style={{ backgroundColor: glowColor }}
              />
              <div
                className="absolute inset-2 rounded-full"
                style={{ backgroundColor: wingColor, opacity: 0.6 }}
              />
              <div
                className="absolute inset-4 rounded-full"
                style={{ backgroundColor: dressColor }}
              />
              {wingStyle === "sparkle" && (
                <>
                  {[...Array(4)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-2 h-2 bg-yellow-300 rounded-full"
                      style={{
                        top: `${10 + Math.sin(i * 1.5) * 30}%`,
                        left: `${10 + Math.cos(i * 1.5) * 30}%`,
                      }}
                      animate={{ scale: [0.5, 1, 0.5], opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                </>
              )}
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
            data-testid="button-save-customization"
          >
            {saveMutation.isPending ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <Sparkles className="w-5 h-5" />
              </motion.div>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Save Changes
              </>
            )}
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
