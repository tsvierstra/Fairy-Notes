import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import BottomMenu from "@/components/BottomMenu";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, startOfWeek, addDays, isSameDay } from "date-fns";
import type { Habit, HabitCompletion } from "@shared/schema";

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

interface CustomHabit {
  id: string;
  name: string;
}

export default function Habits() {
  const queryClient = useQueryClient();
  const [newHabitName, setNewHabitName] = useState("");
  
  const currentWeekStart = useMemo(() => 
    startOfWeek(new Date(), { weekStartsOn: 0 }), 
    []
  );

  const weekDays = useMemo(() => 
    Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i)),
    [currentWeekStart]
  );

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
      return res.json();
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
    if (confirm(`Delete habit: "${habit.name}"?`)) {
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
      <div className="relative w-full max-w-[390px] min-h-[600px] h-[min(100svh,700px)] bg-white rounded-[20px] shadow-[0_12px_30px_rgba(100,72,138,0.18)] overflow-hidden flex flex-col">
        
        <div className="relative z-10 flex flex-col p-4 h-full">
          
          <header className="text-center mb-4">
            <h1 className="text-2xl font-semibold text-[#4a3b5f] tracking-wide">Habit Tracker</h1>
            <p className="text-sm text-[#4a3b5f]/70">Today • {todayFormatted}</p>
          </header>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addHabit()}
              placeholder="+ Add a new habit..."
              className="flex-1 rounded-full border-none px-4 py-2.5 text-sm bg-white/70 shadow-[0_0_0_1px_rgba(192,160,224,0.4)] outline-none focus:shadow-[0_0_0_2px_rgba(192,160,224,0.6)] placeholder:text-[#4a3b5f]/50"
              data-testid="input-new-habit"
            />
            <button
              onClick={addHabit}
              className="rounded-full px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shadow-[0_5px_14px_rgba(193,140,255,0.5)] active:translate-y-[1px] active:shadow-[0_3px_10px_rgba(193,140,255,0.6)] transition-all"
              style={{ background: "linear-gradient(135deg, #f7a4e3, #c18cff)" }}
              data-testid="button-add-habit"
            >
              Add
            </button>
          </div>

          <div className="flex-1 bg-white rounded-2xl shadow-inner overflow-hidden flex flex-col mb-14">
            <div className="flex items-baseline justify-between px-4 py-3 border-b border-purple-100">
              <span className="font-semibold text-[#4a3b5f]">Your Habits</span>
              <span className="text-xs text-[#4a3b5f]/70">This Week</span>
            </div>

            <div className="grid grid-cols-[1.4fr_1.8fr] items-center px-4 py-2 text-xs uppercase tracking-wider text-[#4a3b5f]/60">
              <span>Habit</span>
              <div className="flex justify-between text-[10px]">
                {DAY_LABELS.map((label, i) => (
                  <span 
                    key={i} 
                    className={cn(
                      "w-6 text-center",
                      isToday(weekDays[i]) && "text-purple-600 font-bold"
                    )}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-2" style={{ scrollbarWidth: 'thin' }}>
              <AnimatePresence mode="popLayout">
                {customHabits.map((habit, index) => (
                  <motion.div
                    key={habit.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className={cn(
                      "grid grid-cols-[1.4fr_1.8fr] items-center py-2 px-2 rounded-lg",
                      index % 2 === 0 ? "bg-[#f8f3ff]/90" : "bg-[#fff9ff]/90"
                    )}
                  >
                    <div className="flex items-center justify-between gap-1 pr-2">
                      <span className="text-sm text-[#4a3b5f] truncate flex-1">{habit.name}</span>
                      <div className="flex gap-1 flex-shrink-0">
                        <button
                          onClick={() => editHabit(habit)}
                          className="px-1.5 py-0.5 rounded-full text-[10px] bg-purple-200/30 text-[#5a4575] hover:bg-purple-200/50 transition-colors"
                          data-testid={`button-edit-habit-${habit.id}`}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteHabit(habit)}
                          className="px-1.5 py-0.5 rounded-full text-[10px] bg-pink-200/40 text-[#7a3045] hover:bg-pink-200/60 transition-colors"
                          data-testid={`button-delete-habit-${habit.id}`}
                        >
                          Del
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between">
                      {weekDays.map((day, dayIdx) => {
                        const completed = isHabitCompleted(habit.name, day);
                        return (
                          <button
                            key={dayIdx}
                            onClick={() => handleToggle(habit.name, day)}
                            className="relative w-6 h-6 flex items-center justify-center"
                            data-testid={`star-${habit.id}-${dayIdx}`}
                          >
                            <motion.span
                              animate={completed ? { scale: [1, 1.3, 1] } : {}}
                              transition={{ duration: 0.3 }}
                              className={cn(
                                "text-lg transition-all",
                                completed 
                                  ? "text-amber-400 drop-shadow-[0_0_5px_rgba(246,177,63,0.7)]" 
                                  : "text-purple-300"
                              )}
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
                                <span className="text-amber-300 text-xs">✨</span>
                              </motion.div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {customHabits.length === 0 && (
                <div className="text-center text-[#4a3b5f]/50 text-sm py-8">
                  No habits yet. Add one above!
                </div>
              )}
            </div>

            <p className="text-center text-xs text-[#4a3b5f]/70 py-2 border-t border-purple-100">
              🌟 Tap a star to mark your habit complete for that day.
            </p>
          </div>

          <BottomMenu />
        </div>
      </div>
    </div>
  );
}
