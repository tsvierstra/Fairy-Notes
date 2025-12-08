import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { Plus, Pencil, Palette, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import BottomMenu from "@/components/BottomMenu";
import SeasonalParticles from "@/components/SeasonalParticles";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, startOfWeek, addDays, isSameDay } from "date-fns";
import type { HabitCompletion } from "@shared/schema";

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

const STAR_COLORS = [
  { name: "Gold", color: "#f6b13f", shadow: "rgba(246,177,63,0.7)" },
  { name: "Pink", color: "#f472b6", shadow: "rgba(244,114,182,0.7)" },
  { name: "Purple", color: "#a78bfa", shadow: "rgba(167,139,250,0.7)" },
  { name: "Blue", color: "#60a5fa", shadow: "rgba(96,165,250,0.7)" },
  { name: "Green", color: "#4ade80", shadow: "rgba(74,222,128,0.7)" },
  { name: "Red", color: "#f87171", shadow: "rgba(248,113,113,0.7)" },
];

interface CustomHabit {
  id: string;
  name: string;
}

function SwipeableHabitRow({ 
  habit, 
  weekDays, 
  isToday, 
  isHabitCompleted, 
  handleToggle, 
  editHabit,
  deleteHabit,
  starColor,
  starShadow,
}: {
  habit: CustomHabit;
  weekDays: Date[];
  isToday: (date: Date) => boolean;
  isHabitCompleted: (habitName: string, date: Date) => boolean;
  handleToggle: (habitName: string, date: Date) => void;
  editHabit: (habit: CustomHabit) => void;
  deleteHabit: (habit: CustomHabit) => void;
  starColor: string;
  starShadow: string;
}) {
  const x = useMotionValue(0);
  const buttonOpacity = useTransform(x, [-120, -60], [1, 0]);
  const buttonScale = useTransform(x, [-120, -60], [1, 0.8]);

  return (
    <div className="relative overflow-hidden rounded-lg">
      <div className="absolute right-0 top-0 bottom-0 flex items-center">
        <motion.button
          onClick={() => editHabit(habit)}
          className="h-full px-4 bg-purple-400 flex items-center justify-center"
          style={{ opacity: buttonOpacity, scale: buttonScale }}
          data-testid={`button-edit-habit-${habit.id}`}
        >
          <Pencil className="w-4 h-4 text-white" />
        </motion.button>
        <motion.button
          onClick={() => deleteHabit(habit)}
          className="h-full px-4 bg-red-400 flex items-center justify-center"
          style={{ opacity: buttonOpacity, scale: buttonScale }}
          data-testid={`button-delete-habit-${habit.id}`}
        >
          <Trash2 className="w-4 h-4 text-white" />
        </motion.button>
      </div>
      
      <motion.div
        drag="x"
        dragConstraints={{ left: -120, right: 0 }}
        dragElastic={0.1}
        style={{ x }}
        className={cn(
          "grid grid-cols-[1fr_1.6fr] items-center py-2.5 pl-3 pr-5 rounded-lg cursor-grab active:cursor-grabbing",
          "bg-[#f0e6fa]"
        )}
      >
        <div className="flex items-center pr-2 min-w-0">
          <span className="text-base text-[#4a3b5f] truncate">{habit.name}</span>
        </div>

        <div className="grid grid-cols-7">
          {weekDays.map((day, dayIdx) => {
            const completed = isHabitCompleted(habit.name, day);
            return (
              <button
                key={dayIdx}
                onClick={() => handleToggle(habit.name, day)}
                className="relative flex items-center justify-center h-8"
                data-testid={`star-${habit.id}-${dayIdx}`}
              >
                <motion.span
                  animate={completed ? { scale: [1, 1.3, 1] } : {}}
                  transition={{ duration: 0.3 }}
                  className="transition-all"
                  style={{ 
                    fontSize: '22px',
                    color: completed ? starColor : '#c4b5fd',
                    filter: completed ? `drop-shadow(0 0 5px ${starShadow})` : 'none',
                  }}
                >
                  {completed ? "★" : "☆"}
                </motion.span>
                {completed && (
                  <motion.div
                    initial={{ opacity: 1, scale: 0 }}
                    animate={{ opacity: 0, scale: 2, y: -20 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <span style={{ color: starColor }} className="text-xs">✨</span>
                  </motion.div>
                )}
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

export default function Habits() {
  const queryClient = useQueryClient();
  const [newHabitName, setNewHabitName] = useState("");
  const [selectedColorIndex, setSelectedColorIndex] = useState(() => {
    const saved = localStorage.getItem("habitStarColor");
    return saved ? parseInt(saved, 10) : 0;
  });
  
  const currentWeekStart = useMemo(() => 
    startOfWeek(new Date(), { weekStartsOn: 0 }), 
    []
  );

  const weekDays = useMemo(() => 
    Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i)),
    [currentWeekStart]
  );

  useEffect(() => {
    localStorage.setItem("habitStarColor", selectedColorIndex.toString());
  }, [selectedColorIndex]);

  const starColor = STAR_COLORS[selectedColorIndex].color;
  const starShadow = STAR_COLORS[selectedColorIndex].shadow;

  const { data: customHabits = [] } = useQuery<CustomHabit[]>({
    queryKey: ["/api/custom-habits"],
    queryFn: async () => {
      const res = await fetch("/api/custom-habits");
      if (!res.ok) throw new Error("Failed to fetch custom habits");
      return res.json();
    },
  });

  const { data: habitCompletions = [] } = useQuery<HabitCompletion[]>({
    queryKey: ["/api/habit-completions"],
    queryFn: async () => {
      const res = await fetch("/api/habit-completions");
      if (!res.ok) throw new Error("Failed to fetch habit completions");
      return res.json();
    },
  });

  const createHabitMutation = useMutation({
    mutationFn: async (name: string) => {
      const res = await fetch("/api/custom-habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error("Failed to create habit");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-habits"] });
    },
  });

  const updateHabitMutation = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const res = await fetch(`/api/custom-habits/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error("Failed to update habit");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-habits"] });
    },
  });

  const deleteHabitMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/custom-habits/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete habit");
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-habits"] });
    },
  });

  const toggleHabitMutation = useMutation({
    mutationFn: async ({ habitName, date }: { habitName: string; date: string }) => {
      const res = await fetch("/api/habit-completions/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ habitName, date }),
      });
      if (!res.ok) throw new Error("Failed to toggle habit");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habit-completions"] });
    },
  });

  const isHabitCompleted = (habitName: string, date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return habitCompletions.some(
      (c: HabitCompletion) => c.habitName === habitName && c.date === dateStr
    );
  };

  const handleToggle = (habitName: string, date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    toggleHabitMutation.mutate({ habitName, date: dateStr });
  };

  const addHabit = () => {
    if (!newHabitName.trim()) return;
    createHabitMutation.mutate(newHabitName.trim());
    setNewHabitName("");
  };

  const editHabit = (habit: CustomHabit) => {
    const newName = prompt("Edit habit name:", habit.name);
    if (newName === null) return;
    const trimmed = newName.trim();
    if (!trimmed) return;
    updateHabitMutation.mutate({ id: habit.id, name: trimmed });
  };

  const deleteHabit = (habit: CustomHabit) => {
    if (confirm(`Delete "${habit.name}"?`)) {
      deleteHabitMutation.mutate(habit.id);
    }
  };

  const isToday = (date: Date) => isSameDay(date, new Date());

  const todayFormatted = format(new Date(), "EEE, MMM d");

  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center p-4 font-sans relative overflow-hidden"
      style={{ background: "linear-gradient(180deg, #ffe0f2 0%, #f3e7ff 50%, #f9f5ff 100%)" }}
    >
      <div className="relative w-full max-w-[390px] min-h-[100svh] bg-[#f8f4fc] rounded-[40px] shadow-2xl border-[8px] border-[#d4b8e8] ring-1 ring-white/20 overflow-hidden flex flex-col">
        
        <SeasonalParticles particleCount={8} />
        
        <div className="relative z-10 flex flex-col p-4 flex-1">
          
          <header className="text-center mb-2">
            <h1 className="text-xl font-semibold text-[#4a3b5f] tracking-wide">Habit Tracker</h1>
            <p className="text-xs text-[#4a3b5f]/70">Today • {todayFormatted}</p>
          </header>

          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addHabit()}
              placeholder="+ Add a new habit..."
              className="flex-1 rounded-full border-none px-4 py-3 text-sm bg-white text-black shadow-[0_0_0_1px_rgba(192,160,224,0.4)] outline-none focus:shadow-[0_0_0_2px_rgba(192,160,224,0.6)] placeholder:text-[#4a3b5f]/50"
              data-testid="input-new-habit"
            />
            <button
              onClick={addHabit}
              className="rounded-full px-4 py-3 text-sm font-semibold text-white whitespace-nowrap shadow-[0_5px_14px_rgba(193,140,255,0.5)] active:translate-y-[1px] active:shadow-[0_3px_10px_rgba(193,140,255,0.6)] transition-all"
              style={{ background: "linear-gradient(135deg, #f7a4e3, #c18cff)" }}
              data-testid="button-add-habit"
            >
              Add
            </button>
          </div>

          <div className="bg-[#ede4f7] rounded-2xl shadow-inner overflow-hidden flex flex-col mb-2 h-[320px]">
            <div className="flex items-baseline justify-between px-4 py-3 border-b border-purple-200/50">
              <span className="font-semibold text-base text-[#4a3b5f]">Your Habits</span>
              <span className="text-sm text-[#4a3b5f]/70">This Week</span>
            </div>

            <div className="grid grid-cols-[1fr_1.6fr] items-center pl-5 pr-7 py-2 text-sm uppercase tracking-wider text-[#4a3b5f]/60">
              <span>Habit</span>
              <div className="grid grid-cols-7 text-xs">
                {DAY_LABELS.map((label, i) => (
                  <span 
                    key={i} 
                    className={cn(
                      "text-center",
                      isToday(weekDays[i]) && "text-purple-600 font-bold"
                    )}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-2 space-y-1.5" style={{ scrollbarWidth: 'thin' }}>
              <AnimatePresence mode="popLayout">
                {customHabits.map((habit) => (
                  <motion.div
                    key={habit.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                  >
                    <SwipeableHabitRow
                      habit={habit}
                      weekDays={weekDays}
                      isToday={isToday}
                      isHabitCompleted={isHabitCompleted}
                      handleToggle={handleToggle}
                      editHabit={editHabit}
                      deleteHabit={deleteHabit}
                      starColor={starColor}
                      starShadow={starShadow}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>

              {customHabits.length === 0 && (
                <div className="text-center text-[#4a3b5f]/50 text-base py-8">
                  No habits yet. Add one above!
                </div>
              )}
            </div>

            <p className="text-center text-sm text-[#4a3b5f]/70 py-2 border-t border-purple-200/50">
              🌟 Tap a star to complete • Swipe left to edit/delete
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 py-1">
            <Palette className="w-4 h-4 text-[#4a3b5f]/60" />
            <span className="text-xs text-[#4a3b5f]/60 mr-1">Star Color:</span>
            {STAR_COLORS.map((colorOption, idx) => (
              <button
                key={colorOption.name}
                onClick={() => setSelectedColorIndex(idx)}
                className={cn(
                  "w-6 h-6 rounded-full transition-all flex items-center justify-center",
                  selectedColorIndex === idx 
                    ? "ring-2 ring-offset-1 ring-purple-400 scale-110" 
                    : "hover:scale-105"
                )}
                style={{ backgroundColor: colorOption.color }}
                title={colorOption.name}
                data-testid={`color-${colorOption.name.toLowerCase()}`}
              >
                {selectedColorIndex === idx && (
                  <span className="text-white text-xs font-bold drop-shadow">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>
        
        <BottomMenu />
      </div>
    </div>
  );
}
