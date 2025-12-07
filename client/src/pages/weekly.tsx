import { useState, useMemo } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { Plus, Trash2, Check, ChevronLeft, ChevronRight, Circle, StickyNote, Calendar, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import BottomMenu from "@/components/BottomMenu";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, startOfWeek, addDays, addWeeks, subWeeks, isSameDay, parseISO } from "date-fns";
import type { WeeklyTask, Note } from "@shared/schema";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function SwipeableTaskRow({
  task,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: WeeklyTask;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const x = useMotionValue(0);
  const editOpacity = useTransform(x, [-120, -60], [1, 0]);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (isDeleting) return;
    if (info.offset.x < -100) {
      setIsDeleting(true);
      onDelete();
    } else if (info.offset.x < -40) {
      onEdit();
    }
    x.set(0);
  };

  const handleDelete = () => {
    if (isDeleting) return;
    setIsDeleting(true);
    onDelete();
  };

  return (
    <div className="relative overflow-hidden rounded-lg">
      <motion.div
        className="absolute right-0 top-0 bottom-0 flex items-center gap-2 px-3"
        style={{ opacity: editOpacity }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            x.set(0);
            onEdit();
          }}
          className="bg-purple-400 rounded-full p-2 hover:bg-purple-500 transition-colors"
          data-testid={`button-edit-task-${task.id}`}
        >
          <Pencil className="w-3 h-3 text-white" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDelete();
          }}
          className="bg-red-400 rounded-full p-2 hover:bg-red-500 transition-colors"
          data-testid={`button-delete-task-${task.id}`}
          disabled={isDeleting}
        >
          <Trash2 className="w-3 h-3 text-white" />
        </button>
      </motion.div>

      <motion.div
        drag="x"
        dragConstraints={{ left: -120, right: 0 }}
        dragElastic={0.1}
        onDragEnd={handleDragEnd}
        style={{ x }}
        className={cn(
          "bg-white/20 backdrop-blur-sm rounded-lg p-2 flex items-center gap-2 cursor-grab active:cursor-grabbing",
          task.done && "opacity-60"
        )}
      >
        <button
          onClick={onToggle}
          className="flex-shrink-0"
          data-testid={`checkbox-task-${task.id}`}
        >
          <div className={cn(
            "w-4 h-4 rounded-full border-2 transition-all flex items-center justify-center",
            task.done
              ? "bg-purple-400 border-purple-400"
              : "border-white/50 hover:border-white"
          )}>
            {task.done && <Check className="w-2.5 h-2.5 text-white" />}
          </div>
        </button>
        <span className={cn(
          "flex-1 text-xs text-black",
          task.done && "line-through opacity-60"
        )}>
          {task.text}
        </span>
      </motion.div>
    </div>
  );
}

export default function Weekly() {
  const queryClient = useQueryClient();
  const [currentWeekStart, setCurrentWeekStart] = useState(() => 
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [selectedDay, setSelectedDay] = useState<number | null>(() => {
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    for (let i = 0; i < 7; i++) {
      if (isSameDay(addDays(weekStart, i), today)) {
        return i;
      }
    }
    return 0;
  });
  const [newTaskText, setNewTaskText] = useState("");
  const [newNoteText, setNewNoteText] = useState("");
  const [editingTask, setEditingTask] = useState<WeeklyTask | null>(null);
  const [editTaskText, setEditTaskText] = useState("");

  const weekDays = useMemo(() => 
    Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i)),
    [currentWeekStart]
  );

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
      return res.json();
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
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes", weekStartStr] });
    },
  });

  const getTasksForDay = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return weeklyTasks.filter((task: WeeklyTask) => task.date === dateStr);
  };

  const addTask = () => {
    if (!newTaskText.trim() || selectedDay === null) return;
    createWeeklyTaskMutation.mutate({
      text: newTaskText,
      date: format(weekDays[selectedDay], "yyyy-MM-dd"),
      done: false,
    });
    setNewTaskText("");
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

  const selectedDayTasks = selectedDay !== null ? getTasksForDay(weekDays[selectedDay]) : [];

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#f6edfc] to-[#af95d2] p-4 font-sans relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-400/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-pink-400/30 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-[390px] min-h-[600px] h-[min(100svh,700px)] bg-gradient-to-b from-[#e6d5f5] to-[#a288c4] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#b99bdb] ring-1 ring-white/20 flex flex-col">
        
        <div className="relative z-10 flex flex-col p-3 h-full">
          
          <div className="flex items-center justify-center mb-2">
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
          </div>

          <h1 className="text-center text-lg font-bold text-black tracking-wide mb-2">Weekly Tasks</h1>

          <div className="flex-1 bg-[#4a2878]/40 backdrop-blur-md border border-white/20 rounded-2xl p-3 mb-14 mt-[15%] overflow-hidden flex flex-col">
            
            <div className="flex gap-1 mb-3 overflow-x-auto pb-1" style={{ scrollbarWidth: 'thin' }}>
              {weekDays.map((day, dayIdx) => (
                <button
                  key={dayIdx}
                  onClick={() => setSelectedDay(dayIdx)}
                  className={cn(
                    "flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all",
                    selectedDay === dayIdx
                      ? "bg-white text-purple-600 shadow-md"
                      : isToday(day)
                        ? "bg-yellow-400/30 text-black hover:bg-yellow-400/50"
                        : "bg-white/20 text-black hover:bg-white/30"
                  )}
                  data-testid={`day-tab-${dayIdx}`}
                >
                  <div className="flex flex-col items-center">
                    <span>{DAY_LABELS[dayIdx]}</span>
                    <span className="text-[10px] opacity-70">{format(day, "d")}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 mb-2">
              <Circle className="w-3 h-3 text-purple-200" />
              <span className="text-[10px] font-bold text-purple-200 uppercase tracking-wider">
                {selectedDay !== null ? format(weekDays[selectedDay], "EEEE") : "Select a day"}
              </span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto space-y-2 mb-2" style={{ scrollbarWidth: 'thin' }}>
              <AnimatePresence mode="popLayout">
                {selectedDayTasks.map((task: WeeklyTask) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                  >
                    <SwipeableTaskRow
                      task={task}
                      onToggle={() => updateWeeklyTaskMutation.mutate({
                        id: task.id,
                        updates: { done: !task.done },
                      })}
                      onEdit={() => {
                        setEditingTask(task);
                        setEditTaskText(task.text);
                      }}
                      onDelete={() => deleteWeeklyTaskMutation.mutate(task.id)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {selectedDayTasks.length === 0 && (
                <div className="text-center text-white/50 text-sm py-4">
                  No tasks for this day
                </div>
              )}
            </div>

            {selectedDay !== null && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addTask()}
                  placeholder="Add a task..."
                  className="flex-1 bg-white/20 border border-white/30 rounded-xl px-3 py-2 text-sm text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  data-testid="input-new-task"
                />
                <button
                  onClick={addTask}
                  className="bg-purple-500 hover:bg-purple-600 text-white rounded-xl px-3 py-2 transition-colors"
                  data-testid="button-add-task"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            )}

            <div className="mt-2 pt-2 border-t border-white/20 flex-shrink-0">
              <div className="flex items-center gap-1 mb-2">
                <StickyNote className="w-3 h-3 text-purple-200" />
                <span className="text-[10px] font-bold text-purple-200 uppercase tracking-wider">Weekly Notes</span>
              </div>
              
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addNote()}
                  placeholder="Quick note..."
                  className="flex-1 bg-white/20 border border-white/30 rounded-lg px-2 py-1 text-xs text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  data-testid="input-new-note"
                />
                <button
                  onClick={addNote}
                  className="bg-purple-400/50 hover:bg-purple-400/70 text-white rounded-lg px-2 py-1 transition-colors"
                  data-testid="button-add-note"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              
              <div className="flex flex-wrap gap-1 max-h-[30px] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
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
                    <span className={cn("text-black", note.done && "line-through")}>{note.text}</span>
                    <button
                      onClick={() => deleteNoteMutation.mutate(note.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-2.5 h-2.5 text-red-300" />
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          <BottomMenu />

          {editingTask && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
              onClick={() => setEditingTask(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-[#e6d5f5] rounded-2xl p-4 w-full max-w-[300px] shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-lg font-bold text-[#4a3b5f] mb-3">Edit Task</h3>
                <input
                  type="text"
                  value={editTaskText}
                  onChange={(e) => setEditTaskText(e.target.value)}
                  className="w-full bg-white rounded-lg px-3 py-2 text-sm text-black mb-3 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  data-testid="input-edit-task"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingTask(null)}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg py-2 text-sm font-medium transition-colors"
                    data-testid="button-cancel-edit"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (editTaskText.trim()) {
                        updateWeeklyTaskMutation.mutate({
                          id: editingTask.id,
                          updates: { text: editTaskText.trim() },
                        });
                        setEditingTask(null);
                      }
                    }}
                    className="flex-1 bg-purple-500 hover:bg-purple-600 text-white rounded-lg py-2 text-sm font-medium transition-colors"
                    data-testid="button-save-edit"
                  >
                    Save
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
