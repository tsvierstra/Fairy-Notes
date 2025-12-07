import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Sparkles, Palette, ChevronLeft, ChevronRight, Coffee, Sun, Moon, Cookie, UtensilsCrossed } from "lucide-react";
import fairyImage from "@assets/5D06855F-8293-4B44-96C4-97219B5C8468_1765074109135.png";
import { cn } from "@/lib/utils";
import BottomMenu from "@/components/BottomMenu";
import FairyCustomizer from "@/components/FairyCustomizer";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, addDays, subDays } from "date-fns";
import type { FairyCustomization, FoodEntry } from "@shared/schema";

const MEAL_TYPES = [
  { id: "breakfast", label: "Breakfast", icon: Coffee, color: "from-orange-200 to-orange-400" },
  { id: "lunch", label: "Lunch", icon: Sun, color: "from-yellow-200 to-yellow-400" },
  { id: "dinner", label: "Dinner", icon: Moon, color: "from-indigo-200 to-indigo-400" },
  { id: "snack", label: "Snack", icon: Cookie, color: "from-pink-200 to-pink-400" },
] as const;

type MealType = typeof MEAL_TYPES[number]["id"];

export default function Food() {
  const queryClient = useQueryClient();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<MealType | null>(null);

  const dateStr = format(currentDate, "yyyy-MM-dd");

  const { data: customization } = useQuery<FairyCustomization>({
    queryKey: ["fairy-customization", "food"],
    queryFn: async () => {
      const res = await fetch("/api/fairy-customizations/food");
      if (!res.ok) throw new Error("Failed to fetch customization");
      return res.json();
    },
  });

  const { data: foodEntries = [], isLoading } = useQuery<FoodEntry[]>({
    queryKey: ["/api/food", dateStr],
    queryFn: async () => {
      const res = await fetch(`/api/food?date=${dateStr}`);
      if (!res.ok) throw new Error("Failed to fetch food entries");
      return res.json();
    },
  });

  const createFoodMutation = useMutation({
    mutationFn: async (entry: { date: string; mealType: string; foodName: string; notes?: string }) => {
      const res = await fetch("/api/food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
      if (!res.ok) throw new Error("Failed to create food entry");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/food", dateStr] });
    },
  });

  const deleteFoodMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/food/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete food entry");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/food", dateStr] });
    },
  });

  const navigateDate = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => 
      direction === 'prev' ? subDays(prev, 1) : addDays(prev, 1)
    );
  };

  const getEntriesForMeal = (mealType: string) => {
    return foodEntries.filter((e: FoodEntry) => e.mealType === mealType);
  };

  const addFoodEntry = (mealType: string) => {
    const foodName = prompt("What did you eat?");
    if (foodName) {
      createFoodMutation.mutate({
        date: dateStr,
        mealType,
        foodName,
      });
    }
  };

  const isToday = format(currentDate, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#e8f5e9] to-[#a5d6a7] p-4 font-sans relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-green-300/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-emerald-300/30 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-[390px] min-h-[600px] h-[min(100svh,700px)] bg-gradient-to-b from-[#e8f5e9] to-[#c8e6c9] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#81c784] ring-1 ring-white/20 flex flex-col">
        
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0.2, scale: 0.5 }}
              animate={{ opacity: [0.2, 0.8, 0.2], scale: [0.5, 1, 0.5] }}
              transition={{ duration: 3 + i, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-1 h-1 bg-white rounded-full shadow-[0_0_8px_white]"
              style={{
                top: `${Math.random() * 80 + 10}%`,
                left: `${Math.random() * 80 + 10}%`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col p-4 h-full">
          
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center mb-3"
          >
            <div className="relative w-[101px] h-[101px] mb-1">
              <div 
                className="absolute inset-0 rounded-full blur-2xl opacity-30"
                style={{ backgroundColor: customization?.glowColor || "#a5d6a7" }}
              />
              <motion.div
                className="absolute inset-6 rounded-full opacity-40"
                style={{ backgroundColor: customization?.dressColor || "#66bb6a" }}
                animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute"
                  style={{
                    top: `${50 + Math.sin(i * (2 * Math.PI / 8)) * 48}%`,
                    left: `${50 + Math.cos(i * (2 * Math.PI / 8)) * 48}%`,
                    backgroundColor: customization?.wingColor || "#81c784",
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                  }}
                  animate={{
                    opacity: [0.5, 1, 0.5],
                    scale: [0.5, 1.2, 0.5],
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
                src={fairyImage} 
                alt="Fairy" 
                className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)]"
              />
              <button
                onClick={() => setIsCustomizerOpen(true)}
                className="absolute bottom-0 right-1 w-6 h-6 bg-white/90 rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-colors"
                data-testid="button-customize-fairy-food"
              >
                <Palette className="w-3 h-3 text-green-600" />
              </button>
            </div>
            
            <h1 className="text-lg font-bold text-black tracking-wider uppercase drop-shadow-sm flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4" />
              Food Journal
            </h1>
            <p className="text-black/70 text-xs font-medium flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Nourish your body
              <Sparkles className="w-3 h-3" />
            </p>
          </motion.div>

          <div className="flex items-center justify-center gap-3 mb-3">
            <button
              onClick={() => navigateDate('prev')}
              className="p-1.5 bg-white/30 rounded-full hover:bg-white/50 transition-colors"
              data-testid="button-prev-day"
            >
              <ChevronLeft className="w-4 h-4 text-black" />
            </button>
            <span className={cn(
              "text-sm font-bold min-w-[120px] text-center",
              isToday ? "text-green-700" : "text-black"
            )}>
              {isToday ? "Today" : format(currentDate, "EEE, MMM d")}
            </span>
            <button
              onClick={() => navigateDate('next')}
              className="p-1.5 bg-white/30 rounded-full hover:bg-white/50 transition-colors"
              data-testid="button-next-day"
            >
              <ChevronRight className="w-4 h-4 text-black" />
            </button>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex-1 mb-14 overflow-y-auto"
            style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(251, 191, 36, 0.5) transparent' }}
          >
            <div className="grid grid-cols-2 gap-2">
              {MEAL_TYPES.map((meal) => {
                const Icon = meal.icon;
                const entries = getEntriesForMeal(meal.id);
                
                return (
                  <motion.div
                    key={meal.id}
                    className="bg-[#f1f8e9] rounded-xl p-3 min-h-[140px] flex flex-col shadow-md border border-green-200/50"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <Icon className="w-4 h-4 text-green-700" />
                        <span className="font-semibold text-sm text-black">{meal.label}</span>
                      </div>
                      <motion.button
                        onClick={() => addFoodEntry(meal.id)}
                        whileTap={{ scale: 0.9 }}
                        className="w-5 h-5 bg-green-400/80 rounded-full flex items-center justify-center hover:bg-green-500 transition-colors"
                        data-testid={`button-add-${meal.id}`}
                      >
                        <Plus className="w-3 h-3 text-green-900" />
                      </motion.button>
                    </div>
                    
                    <div className="flex-1 space-y-1 overflow-y-auto" style={{ maxHeight: '90px' }}>
                      {entries.length === 0 ? (
                        <p className="text-black/30 text-xs italic">Tap + to add</p>
                      ) : (
                        entries.map((entry: FoodEntry) => (
                          <div
                            key={entry.id}
                            className="flex items-start gap-1.5 group"
                          >
                            <span className="text-green-600 text-xs mt-0.5">•</span>
                            <span className="text-xs text-black flex-1 leading-tight">{entry.foodName}</span>
                            <button
                              onClick={() => deleteFoodMutation.mutate(entry.id)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 -mt-0.5"
                              data-testid={`button-delete-food-${entry.id}`}
                            >
                              <Trash2 className="w-3 h-3 text-red-400 hover:text-red-500" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
        
        <BottomMenu />
      </div>

      <FairyCustomizer
        page="food"
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
      />
    </div>
  );
}
