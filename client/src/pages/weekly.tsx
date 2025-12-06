import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Check, Sparkles, Palette, ChevronLeft, ChevronRight, Droplets, Heart, Footprints, Circle, StickyNote } from "lucide-react";
import fairyImage from "@assets/BE1E0D61-DA00-444A-A13D-0B6E0836C136_1764727971813.png";
import { cn } from "@/lib/utils";
import BottomMenu from "@/components/BottomMenu";
import FairyCustomizer from "@/components/FairyCustomizer";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, startOfWeek, addDays, addWeeks, subWeeks, isSameDay, parseISO } from "date-fns";
import type { FairyCustomization, Habit, HabitCompletion, WeeklyTask, Note } from "@shared/schema";

const HABITS = [
  { id: "water", name: "Water", icon: Droplets, color: "bg-blue-400" },
  { id: "movement", name: "Move", icon: Footprints, color: "bg-green-400" },
  { id: "me-time", name: "Me", icon: Heart, color: "bg-pink-400" },
];

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Weekly() {
  const queryClient = useQueryClient();
  const [currentWeekStart, setCurrentWeekStart] = useState(() => 
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [newTaskText, setNewTaskText] = useState("");
  const [newNoteText, setNewNoteText] = useState("");

  const weekDays = useMemo(() => 
    Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i)),
    [currentWeekStart]
  );

  const { data: customization } = useQuery<FairyCustomization>({
    queryKey: ["fairy-customization", "tasks"],
    queryFn: async () => {
      const res = await fetch("/api/fairy-customizations/tasks");
      if (!res.ok) throw new Error("Failed to fetch customization");
      return res.json();
    },
  });

  const { data: habits = [] } = useQuery<Habit[]>({
    queryKey: ["/api/habits"],
    queryFn: async () => {
      const res = await fetch("/api/habits");
      if (!res.ok) throw new Error("Failed to fetch habits");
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

  const { data: weeklyTasks = [] } = useQuery<WeeklyTask[]>({
    queryKey: ["/api/weekly-tasks"],
    queryFn: async () => {
      const res = await fetch("/api/weekly-tasks");
      if (!res.ok) throw new Error("Failed to fetch weekly tasks");
      return res.json();
    },
  });

  const weekStartStr = format(currentWeekStart, "yyyy-MM-dd");

  const { data: notes = [] } = useQuery<Note[]>({
    queryKey: ["/api/notes", weekStartStr],
    queryFn: async () => {
      const res = await fetch(`/api/notes?weekStart=${weekStartStr}`);
      if (!res.ok) throw new Error("Failed to fetch notes");
      return res.json();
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
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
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

  const createWeeklyTaskMutation = useMutation({
    mutationFn: async (task: { text: string; date: string; done: boolean }) => {
      const res = await fetch("/api/weekly-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
      });
      if (!res.ok) throw new Error("Failed to create task");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/weekly-tasks"] });
    },
  });

  const updateWeeklyTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<WeeklyTask> }) => {
      const res = await fetch(`/api/weekly-tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update task");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/weekly-tasks"] });
    },
  });

  const deleteWeeklyTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/weekly-tasks/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete task");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/weekly-tasks"] });
    },
  });

  const createNoteMutation = useMutation({
    mutationFn: async (note: { text: string; done: boolean; weekStart: string }) => {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(note),
      });
      if (!res.ok) throw new Error("Failed to create note");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes", weekStartStr] });
    },
  });

  const updateNoteMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Note> }) => {
      const res = await fetch(`/api/notes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update note");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes", weekStartStr] });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/notes/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete note");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes", weekStartStr] });
    },
  });

  const isHabitCompleted = (habitId: string, date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return habitCompletions.some(
      (c: HabitCompletion) => c.habitName === habitId && c.date === dateStr
    );
  };

  const getHabitState = (habitId: string) => {
    const habit = habits.find((h: any) => h.habitId === habitId);
    return habit || { level: 0, count: 0 };
  };

  const handleHabitToggle = async (habitId: string, habitName: string, date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    const wasCompleted = isHabitCompleted(habitId, date);
    
    await toggleHabitMutation.mutateAsync({ habitName: habitId, date: dateStr });
    
    if (!wasCompleted) {
      const currentState = getHabitState(habitId);
      let newLevel = currentState.level;
      const newCount = currentState.count + 1;
      
      if (newLevel < 3 && newCount % 3 === 0) {
        newLevel += 1;
      }
      
      saveHabitMutation.mutate({
        habitId,
        name: habitName,
        level: newLevel,
        count: newCount,
      });
    }
  };

  const getTasksForDay = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return weeklyTasks.filter((t: WeeklyTask) => t.date === dateStr);
  };

  const addTask = () => {
    if (!newTaskText.trim() || selectedDay === null) return;
    const dateStr = format(weekDays[selectedDay], "yyyy-MM-dd");
    createWeeklyTaskMutation.mutate({
      text: newTaskText,
      date: dateStr,
      done: false,
    });
    setNewTaskText("");
    setSelectedDay(null);
  };

  const addNote = () => {
    if (!newNoteText.trim()) return;
    createNoteMutation.mutate({
      text: newNoteText,
      done: false,
      weekStart: weekStartStr,
    });
    setNewNoteText("");
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentWeekStart(prev => 
      direction === 'prev' ? subWeeks(prev, 1) : addWeeks(prev, 1)
    );
  };

  const isToday = (date: Date) => isSameDay(date, new Date());

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#f6edfc] to-[#af95d2] p-4 font-sans relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-400/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-pink-400/30 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-[390px] h-[100dvh] max-h-[700px] bg-gradient-to-b from-[#e6d5f5] to-[#a288c4] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#b99bdb] ring-1 ring-white/20">
        
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(10)].map((_, i) => (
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

        <div className="relative z-10 flex flex-col p-3 h-full">
          
          <div className="flex items-center justify-between mb-2">
            <div className="relative w-14 h-14">
              <div 
                className="absolute inset-0 rounded-full blur-xl opacity-30"
                style={{ backgroundColor: customization?.glowColor || "#ede9fe" }}
              />
              <img 
                src={fairyImage} 
                alt="Fairy" 
                className="w-full h-full object-contain drop-shadow-lg"
              />
              <button
                onClick={() => setIsCustomizerOpen(true)}
                className="absolute -bottom-1 -right-1 w-5 h-5 bg-white/90 rounded-full shadow-lg flex items-center justify-center"
                data-testid="button-customize-fairy-weekly"
              >
                <Palette className="w-3 h-3 text-purple-600" />
              </button>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateWeek('prev')}
                className="p-1.5 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
                data-testid="button-prev-week"
              >
                <ChevronLeft className="w-4 h-4 text-black" />
              </button>
              <span className="text-sm font-bold text-black min-w-[100px] text-center">
                {format(currentWeekStart, "MMM d")} - {format(addDays(currentWeekStart, 6), "MMM d")}
              </span>
              <button
                onClick={() => navigateWeek('next')}
                className="p-1.5 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
                data-testid="button-next-week"
              >
                <ChevronRight className="w-4 h-4 text-black" />
              </button>
            </div>
            
            <div className="w-14" />
          </div>

          <h1 className="text-center text-lg font-bold text-black tracking-wide mb-2">Weekly Spread</h1>

          <div className="flex-1 bg-[#4a2878]/40 backdrop-blur-md border border-white/20 rounded-2xl p-2 mb-14 overflow-hidden flex flex-col">
            
            <div className="mb-2">
              <div className="flex items-center gap-1 mb-1.5">
                <Sparkles className="w-3 h-3 text-purple-200" />
                <span className="text-[10px] font-bold text-purple-200 uppercase tracking-wider">Habit Tracker</span>
              </div>
              
              <div className="bg-white/10 rounded-xl p-2">
                <div className="grid grid-cols-8 gap-1">
                  <div className="col-span-1" />
                  {DAY_LABELS.map((label, i) => (
                    <div 
                      key={label} 
                      className={cn(
                        "text-center text-[9px] font-bold",
                        isToday(weekDays[i]) ? "text-yellow-300" : "text-white/60"
                      )}
                    >
                      {label}
                    </div>
                  ))}
                </div>
                
                {HABITS.map((habit) => {
                  const Icon = habit.icon;
                  return (
                    <div key={habit.id} className="grid grid-cols-8 gap-1 mt-1.5 items-center">
                      <div className="flex items-center justify-center">
                        <div className={cn("w-5 h-5 rounded-full flex items-center justify-center", habit.color)}>
                          <Icon className="w-3 h-3 text-white" />
                        </div>
                      </div>
                      {weekDays.map((day, dayIdx) => {
                        const completed = isHabitCompleted(habit.id, day);
                        return (
                          <button
                            key={dayIdx}
                            onClick={() => handleHabitToggle(habit.id, habit.name, day)}
                            className="flex items-center justify-center h-6"
                            data-testid={`habit-dot-${habit.id}-${dayIdx}`}
                          >
                            <motion.div
                              animate={completed ? { scale: [1, 1.2, 1] } : {}}
                              className={cn(
                                "w-4 h-4 rounded-full border-2 transition-all",
                                completed 
                                  ? `${habit.color} border-transparent` 
                                  : "border-white/30 bg-transparent hover:border-white/50"
                              )}
                            >
                              {completed && (
                                <Check className="w-full h-full p-0.5 text-white" />
                              )}
                            </motion.div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 min-h-0 flex flex-col">
              <div className="flex items-center gap-1 mb-1.5">
                <Circle className="w-3 h-3 text-purple-200" />
                <span className="text-[10px] font-bold text-purple-200 uppercase tracking-wider">Daily Tasks</span>
              </div>
              
              <div className="grid grid-cols-7 gap-1 flex-1 min-h-0">
                {weekDays.map((day, dayIdx) => {
                  const dayTasks = getTasksForDay(day);
                  const isSelected = selectedDay === dayIdx;
                  
                  return (
                    <div 
                      key={dayIdx}
                      className={cn(
                        "bg-white/10 rounded-lg p-1 flex flex-col transition-all cursor-pointer",
                        isSelected && "ring-2 ring-purple-300",
                        isToday(day) && "bg-yellow-400/20"
                      )}
                      onClick={() => setSelectedDay(isSelected ? null : dayIdx)}
                      data-testid={`day-column-${dayIdx}`}
                    >
                      <div className={cn(
                        "text-center text-[9px] font-bold mb-1",
                        isToday(day) ? "text-yellow-300" : "text-white/70"
                      )}>
                        {format(day, "d")}
                      </div>
                      
                      <div className="flex-1 space-y-0.5 overflow-y-auto" style={{ maxHeight: '80px' }}>
                        {dayTasks.map((task: WeeklyTask) => (
                          <motion.div
                            key={task.id}
                            className="flex items-start gap-0.5 group"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateWeeklyTaskMutation.mutate({
                                  id: task.id,
                                  updates: { done: !task.done },
                                });
                              }}
                              className="flex-shrink-0 mt-0.5"
                            >
                              <div className={cn(
                                "w-2.5 h-2.5 rounded-sm border transition-all",
                                task.done 
                                  ? "bg-purple-400 border-purple-400" 
                                  : "border-white/40"
                              )}>
                                {task.done && <Check className="w-full h-full text-white" />}
                              </div>
                            </button>
                            <span className={cn(
                              "text-[8px] leading-tight break-words",
                              task.done ? "text-white/40 line-through" : "text-white"
                            )}>
                              {task.text}
                            </span>
                          </motion.div>
                        ))}
                      </div>
                      
                      {isSelected && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-1"
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const text = prompt("Enter task:");
                              if (text) {
                                createWeeklyTaskMutation.mutate({
                                  text,
                                  date: format(day, "yyyy-MM-dd"),
                                  done: false,
                                });
                              }
                            }}
                            className="w-full py-0.5 bg-purple-400/50 rounded text-[8px] text-white hover:bg-purple-400/70 transition-colors"
                            data-testid={`button-add-task-${dayIdx}`}
                          >
                            <Plus className="w-3 h-3 mx-auto" />
                          </button>
                        </motion.div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-2">
              <div className="flex items-center gap-1 mb-1">
                <StickyNote className="w-3 h-3 text-purple-200" />
                <span className="text-[10px] font-bold text-purple-200 uppercase tracking-wider">Notes</span>
              </div>
              
              <div className="bg-white/10 rounded-lg p-2 max-h-[60px] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
                <div className="flex flex-wrap gap-1">
                  {notes.map((note: Note) => (
                    <motion.div
                      key={note.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={cn(
                        "inline-flex items-center gap-1 bg-white/20 rounded-full px-2 py-0.5 text-[9px] group",
                        note.done && "opacity-50"
                      )}
                    >
                      <button
                        onClick={() => updateNoteMutation.mutate({ id: note.id, updates: { done: !note.done } })}
                        className="flex-shrink-0"
                      >
                        <div className={cn(
                          "w-2 h-2 rounded-full border",
                          note.done ? "bg-green-400 border-green-400" : "border-white/50"
                        )} />
                      </button>
                      <span className={cn("text-white", note.done && "line-through")}>{note.text}</span>
                      <button
                        onClick={() => deleteNoteMutation.mutate(note.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-2.5 h-2.5 text-white/50 hover:text-red-300" />
                      </button>
                    </motion.div>
                  ))}
                  <button
                    onClick={() => {
                      const text = prompt("Enter note:");
                      if (text) {
                        createNoteMutation.mutate({ text, done: false, weekStart: weekStartStr });
                      }
                    }}
                    className="inline-flex items-center gap-0.5 bg-purple-400/30 rounded-full px-2 py-0.5 text-[9px] text-white/70 hover:bg-purple-400/50 transition-colors"
                    data-testid="button-add-note"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <BottomMenu />
      </div>

      <FairyCustomizer
        page="tasks"
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
      />
    </div>
  );
}
