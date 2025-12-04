import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Droplets, Heart, Footprints, Sparkles } from "lucide-react";
import BottomMenu from "@/components/BottomMenu";
import gardenImage from "@assets/A1187E40-23B5-471F-8266-4DEABA48A1FD_1764814061906.png";
import backgroundImage from "@assets/071D3D5B-0A7E-4251-9251-39027E640B68_1764814396312.png";

const HABITS = [
  {
    id: "water",
    name: "Drink Water",
    icon: Droplets,
  },
  {
    id: "movement",
    name: "Move Your Body",
    icon: Footprints,
  },
  {
    id: "me-time",
    name: "Me Time",
    icon: Heart,
  },
];

const MAX_LEVEL = 3;

function getStageLabel(level: number): string {
  if (level === 0) return "Seedling";
  if (level === 1) return "Sprout";
  if (level === 2) return "Bud";
  return "Bloom";
}

export default function Garden() {
  const queryClient = useQueryClient();
  const [celebratingHabit, setCelebratingHabit] = useState<string | null>(null);

  const { data: habits = [] } = useQuery({
    queryKey: ["/api/habits"],
    queryFn: async () => {
      const res = await fetch("/api/habits");
      if (!res.ok) throw new Error("Failed to fetch habits");
      return res.json();
    },
  });

  const saveHabitMutation = useMutation({
    mutationFn: async (habit: { habitId: string; name: string; level: number; count: number }) => {
      const res = await fetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(habit),
      });
      if (!res.ok) throw new Error("Failed to save habit");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
    },
  });

  const getHabitState = (habitId: string) => {
    const habit = habits.find((h: any) => h.habitId === habitId);
    return habit || { level: 0, count: 0 };
  };

  const handleHabitComplete = (habitId: string, habitName: string) => {
    const currentState = getHabitState(habitId);
    let newLevel = currentState.level;
    const newCount = currentState.count + 1;

    if (newLevel < MAX_LEVEL && newCount % 3 === 0) {
      newLevel += 1;
    }

    setCelebratingHabit(habitId);
    setTimeout(() => setCelebratingHabit(null), 1000);

    saveHabitMutation.mutate({
      habitId,
      name: habitName,
      level: newLevel,
      count: newCount,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#c7f4ff] via-[#f6ffe5] to-[#ffe8c9] flex items-center justify-center p-2">
      <div className="w-full max-w-[390px] min-h-[720px] rounded-[26px] shadow-2xl overflow-hidden relative flex flex-col">
        <img 
          src={backgroundImage}
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20" />
        
        <div className="relative z-10 text-center pt-4 pb-2 px-4">
          <h1 className="text-xl font-bold uppercase tracking-widest text-[#2f3a22] drop-shadow-sm">
            Garden Growth
          </h1>
          <p className="text-sm text-[#2f3a22]/90 mt-1 drop-shadow-sm">
            Complete habits to grow your flowers
          </p>
        </div>

        <div className="relative z-10 flex-1 mx-3 mb-2 rounded-[20px] overflow-hidden">
          <img 
            src={gardenImage}
            alt="Garden"
            className="w-full h-full object-cover"
          />
          
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(8)].map((_, i) => (
              <motion.span
                key={i}
                className="absolute w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]"
                style={{
                  top: `${10 + Math.random() * 40}%`,
                  left: `${10 + Math.random() * 80}%`,
                }}
                animate={{
                  opacity: [0.4, 0.9, 0.4],
                  scale: [0.8, 1.2, 0.8],
                }}
                transition={{
                  duration: 2 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </div>

          <AnimatePresence>
            {celebratingHabit && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute"
                    initial={{ 
                      x: 0, 
                      y: 0, 
                      scale: 0,
                      opacity: 1 
                    }}
                    animate={{ 
                      x: (Math.random() - 0.5) * 200,
                      y: (Math.random() - 0.5) * 200,
                      scale: [0, 1.5, 0],
                      opacity: [1, 1, 0],
                    }}
                    transition={{ duration: 0.8 }}
                  >
                    <Sparkles className="w-6 h-6 text-yellow-400" />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative z-10 mx-3 mb-20 rounded-[18px] bg-white/92 shadow-lg p-3 flex flex-col gap-2">
          {HABITS.map((habit) => {
            const state = getHabitState(habit.id);
            const Icon = habit.icon;
            
            return (
              <motion.div
                key={habit.id}
                className="flex items-center justify-between gap-2 p-2 rounded-xl bg-gradient-to-r from-green-50 to-amber-50"
                whileTap={{ scale: 0.98 }}
                data-testid={`habit-row-${habit.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5 text-green-700" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-sm text-[#2f3a22]">{habit.name}</span>
                    <span className="text-xs text-[#2f3a22]/70">
                      {getStageLabel(state.level)} • Done: {state.count}
                    </span>
                  </div>
                </div>
                
                <motion.button
                  onClick={() => handleHabitComplete(habit.id, habit.name)}
                  whileTap={{ scale: 0.95 }}
                  className="px-3 py-2 rounded-full bg-gradient-to-br from-[#e7fff5] to-[#b9f2d6] text-[#204330] text-xs font-semibold uppercase tracking-wide shadow-md border border-green-200/50"
                  data-testid={`button-complete-${habit.id}`}
                >
                  I did this!
                </motion.button>
              </motion.div>
            );
          })}
        </div>

        <BottomMenu />
      </div>
    </div>
  );
}
