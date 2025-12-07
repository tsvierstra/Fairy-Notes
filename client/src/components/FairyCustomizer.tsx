import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Palette, Sparkles, Check } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { FairyCustomization } from "@shared/schema";

interface FairyCustomizerProps {
  page: "affirmations" | "tasks" | "journal" | "calendar" | "tips" | "lantern" | "food" | "progress";
  isOpen: boolean;
  onClose: () => void;
}

const defaultColors: Record<string, { dress: string; wing: string; glow: string }> = {
  affirmations: { dress: "#0fa5b8", wing: "#67e8f9", glow: "#b2f5ea" },
  tasks: { dress: "#8b5cf6", wing: "#c4b5fd", glow: "#ede9fe" },
  journal: { dress: "#ec4899", wing: "#f9a8d4", glow: "#fce7f3" },
  calendar: { dress: "#06b6d4", wing: "#67e8f9", glow: "#cffafe" },
  tips: { dress: "#eab308", wing: "#fde047", glow: "#fef9c3" },
  lantern: { dress: "#f59e0b", wing: "#fcd34d", glow: "#fbbf24" },
  food: { dress: "#f59e0b", wing: "#fbbf24", glow: "#fde68a" },
  progress: { dress: "#a855f7", wing: "#c4b5fd", glow: "#ede9fe" },
};

const colorPresets = {
  dress: ["#0fa5b8", "#8b5cf6", "#ec4899", "#10b981"],
  wing: ["#67e8f9", "#c4b5fd", "#f9a8d4", "#fde047"],
  glow: ["#ffffff", "#b2f5ea", "#fce7f3", "#cffafe"],
};

export default function FairyCustomizer({ page, isOpen, onClose }: FairyCustomizerProps) {
  const queryClient = useQueryClient();
  const defaults = defaultColors[page];
  
  const [dressColor, setDressColor] = useState(defaults.dress);
  const [wingColor, setWingColor] = useState(defaults.wing);
  const [glowColor, setGlowColor] = useState(defaults.glow);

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
      wingStyle: "butterfly",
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
          className="bg-white rounded-3xl p-5 w-full max-w-[340px] shadow-2xl max-h-[90vh] overflow-y-auto"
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

          {/* Glow Color */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-700">Glow Color</h3>
              <div 
                className="w-6 h-6 rounded-full border-2 border-gray-200 shadow-inner"
                style={{ backgroundColor: glowColor }}
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {colorPresets.glow.map((color) => (
                <button
                  key={color}
                  onClick={() => setGlowColor(color)}
                  className={`w-12 h-12 rounded-xl border-2 transition-all ${
                    glowColor === color
                      ? "border-purple-500 scale-110 shadow-lg"
                      : "border-gray-200 hover:scale-105"
                  }`}
                  style={{ backgroundColor: color }}
                  data-testid={`color-glow-${color.replace("#", "")}`}
                >
                  {glowColor === color && (
                    <Check className="w-4 h-4 text-purple-600 mx-auto drop-shadow-md" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Aura Color */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-700">Aura Color</h3>
              <div 
                className="w-6 h-6 rounded-full border-2 border-gray-200"
                style={{ backgroundColor: dressColor }}
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {colorPresets.dress.map((color) => (
                <button
                  key={color}
                  onClick={() => setDressColor(color)}
                  className={`w-12 h-12 rounded-xl border-2 transition-all ${
                    dressColor === color
                      ? "border-purple-500 scale-110 shadow-lg"
                      : "border-gray-200 hover:scale-105"
                  }`}
                  style={{ backgroundColor: color }}
                  data-testid={`color-dress-${color.replace("#", "")}`}
                >
                  {dressColor === color && (
                    <Check className="w-4 h-4 text-white mx-auto drop-shadow-md" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Halo Color */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-700">Halo Color</h3>
              <div 
                className="w-6 h-6 rounded-full border-2 border-gray-200"
                style={{ backgroundColor: wingColor }}
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {colorPresets.wing.map((color) => (
                <button
                  key={color}
                  onClick={() => setWingColor(color)}
                  className={`w-12 h-12 rounded-xl border-2 transition-all ${
                    wingColor === color
                      ? "border-purple-500 scale-110 shadow-lg"
                      : "border-gray-200 hover:scale-105"
                  }`}
                  style={{ backgroundColor: color }}
                  data-testid={`color-wing-${color.replace("#", "")}`}
                >
                  {wingColor === color && (
                    <Check className="w-4 h-4 text-white mx-auto drop-shadow-md" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Preview Section */}
          <div className="bg-gray-50 rounded-2xl p-4 mb-4">
            <h3 className="text-sm font-medium text-gray-700 mb-3 text-center">Preview</h3>
            <div className="relative w-24 h-24 mx-auto">
              <motion.div
                className="absolute inset-0 rounded-full blur-xl"
                style={{ backgroundColor: glowColor }}
                animate={{ opacity: [0.4, 0.6, 0.4] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <motion.div
                className="absolute inset-3 rounded-full"
                style={{ backgroundColor: wingColor, opacity: 0.7 }}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <div
                className="absolute inset-6 rounded-full shadow-lg"
                style={{ backgroundColor: dressColor }}
              />
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: wingColor,
                    top: `${50 + Math.sin(i * (2 * Math.PI / 6)) * 45}%`,
                    left: `${50 + Math.cos(i * (2 * Math.PI / 6)) * 45}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                  animate={{ scale: [0.5, 1, 0.5], opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                />
              ))}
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
