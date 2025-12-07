import { useState } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { Plus, Trash2, Check, Sparkles, Palette, Pencil } from "lucide-react";
import fairyImage from "@assets/BE1E0D61-DA00-444A-A13D-0B6E0836C136_1764727971813.png";
import { cn } from "@/lib/utils";
import BottomMenu from "@/components/BottomMenu";
import FairyCustomizer from "@/components/FairyCustomizer";
import SeasonalParticles from "@/components/SeasonalParticles";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Task, InsertTask, FairyCustomization } from "@shared/schema";

type Priority = "low" | "medium" | "high";

function SwipeableTaskRow({
  task,
  onToggle,
  onEdit,
  onDelete,
  getPriorityColor,
}: {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  getPriorityColor: (p: Priority) => string;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const x = useMotionValue(0);
  const buttonsOpacity = useTransform(x, [-60, -10], [1, 0]);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (isDeleting) return;
    if (info.offset.x < -30) {
      setShowActions(true);
      x.set(-60);
    } else {
      setShowActions(false);
      x.set(0);
    }
  };

  const handleDelete = () => {
    if (isDeleting) return;
    setIsDeleting(true);
    onDelete();
  };

  return (
    <div className="relative overflow-hidden rounded-2xl">
      <motion.div
        className="absolute right-0 top-0 bottom-0 flex items-center gap-1.5 px-2"
        style={{ opacity: buttonsOpacity }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowActions(false);
            x.set(0);
            onEdit();
          }}
          className="bg-purple-400 rounded-full p-1.5 hover:bg-purple-500 transition-colors shadow-md"
        >
          <Pencil className="w-3 h-3 text-white" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDelete();
          }}
          className="bg-red-400 rounded-full p-1.5 hover:bg-red-500 transition-colors shadow-md"
          disabled={isDeleting}
        >
          <Trash2 className="w-3 h-3 text-white" />
        </button>
      </motion.div>

      <motion.div
        drag="x"
        dragConstraints={{ left: -60, right: 0 }}
        dragElastic={0.3}
        dragTransition={{ bounceStiffness: 300, bounceDamping: 20 }}
        onDragEnd={handleDragEnd}
        style={{ x }}
        className="relative z-10 group flex items-center gap-3 bg-white/10 border border-white/10 rounded-2xl p-3 cursor-grab active:cursor-grabbing"
      >
        <button
          onClick={onToggle}
          className={cn(
            "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300",
            task.done 
              ? "bg-purple-400 border-purple-400 scale-110" 
              : "border-purple-300/50 hover:border-purple-300"
          )}
        >
          {task.done && <Check className="w-3.5 h-3.5 text-[#2D1B4E] stroke-[3]" />}
        </button>
        
        <div className="flex-1 min-w-0">
          <p className={cn(
            "text-sm font-medium transition-all duration-300 truncate",
            task.done ? "text-white/30 line-through" : "text-white"
          )}>
            {task.text}
          </p>
        </div>

        <div className={cn(
          "text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border",
          getPriorityColor(task.priority)
        )}>
          {task.priority}
        </div>
      </motion.div>
    </div>
  );
}

export default function Tasks() {
  const queryClient = useQueryClient();
  const [newTask, setNewTask] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTaskText, setEditTaskText] = useState("");

  const { data: customization } = useQuery<FairyCustomization>({
    queryKey: ["fairy-customization", "tasks"],
    queryFn: async () => {
      const res = await fetch("/api/fairy-customizations/tasks");
      if (!res.ok) throw new Error("Failed to fetch customization");
      return res.json();
    },
  });

  // Fetch tasks
  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["tasks"],
    queryFn: async () => {
      const res = await fetch("/api/tasks");
      if (!res.ok) throw new Error("Failed to fetch tasks");
      return res.json();
    },
  });

  // Create task mutation
  const createTaskMutation = useMutation({
    mutationFn: async (task: InsertTask) => {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
      });
      if (!res.ok) throw new Error("Failed to create task");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  // Update task mutation
  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<InsertTask> }) => {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update task");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  // Delete task mutation
  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete task");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const addTask = () => {
    if (!newTask.trim()) return;
    createTaskMutation.mutate({
      text: newTask,
      priority,
      done: false,
    });
    setNewTask("");
  };

  const toggleTask = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    updateTaskMutation.mutate({
      id,
      updates: { done: !task.done },
    });
  };

  const deleteTask = (id: string) => {
    deleteTaskMutation.mutate(id);
  };

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case "low":
        return "bg-emerald-500/20 text-emerald-200 border-emerald-500/50";
      case "medium":
        return "bg-amber-500/20 text-amber-200 border-amber-500/50";
      case "high":
        return "bg-rose-500/20 text-rose-200 border-rose-500/50";
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#f6edfc] to-[#af95d2] p-4 font-sans relative overflow-hidden">
      
      {/* Background Ambient Light */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-400/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-pink-400/30 rounded-full blur-[120px]" />
      </div>

      {/* Phone Frame */}
      <div className="relative w-full max-w-[390px] min-h-[600px] h-[min(100svh,700px)] bg-gradient-to-b from-[#e6d5f5] to-[#a288c4] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#b99bdb] ring-1 ring-white/20 flex flex-col">
        
        {/* Decorative Sparkles */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(15)].map((_, i) => (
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

        <div className="relative z-10 flex flex-col items-center p-4 h-full">
          
          {/* Header Section */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center mt-2 mb-2"
          >
            <div className="relative w-[9.4rem] h-[9.4rem] mb-1">
              <div 
                className="absolute inset-0 rounded-full blur-2xl opacity-30"
                style={{ backgroundColor: customization?.glowColor || "#ede9fe" }}
              />
              {/* Dress color ring effect */}
              <motion.div
                className="absolute inset-12 rounded-full opacity-40"
                style={{ backgroundColor: customization?.dressColor || "#8b5cf6" }}
                animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* Animated Sparkles around fairy */}
              {[...Array(8)].map((_, i) => {
                const wingStyle = customization?.wingStyle || "butterfly";
                return (
                  <motion.div
                    key={i}
                    className="absolute"
                    style={{
                      top: `${50 + Math.sin(i * (2 * Math.PI / 8)) * 48}%`,
                      left: `${50 + Math.cos(i * (2 * Math.PI / 8)) * 48}%`,
                      backgroundColor: customization?.wingColor || "#c4b5fd",
                      width: wingStyle === "sparkle" ? 8 : 6,
                      height: wingStyle === "sparkle" ? 8 : 6,
                      borderRadius: wingStyle === "dragonfly" ? "2px" : "50%",
                    }}
                    animate={{
                      opacity: [0.5, 1, 0.5],
                      scale: wingStyle === "sparkle" ? [0.3, 1.5, 0.3] : [0.5, 1.2, 0.5],
                      rotate: wingStyle === "dragonfly" ? [0, 180, 360] : 0,
                      boxShadow: [`0 0 6px ${customization?.wingColor || "#c4b5fd"}`, `0 0 16px ${customization?.wingColor || "#c4b5fd"}`, `0 0 6px ${customization?.wingColor || "#c4b5fd"}`],
                    }}
                    transition={{
                      duration: wingStyle === "sparkle" ? 1.5 : 2,
                      repeat: Infinity,
                      delay: i * 0.25,
                      ease: "easeInOut",
                    }}
                  />
                );
              })}
              <img 
                src={fairyImage} 
                alt="Fairy" 
                className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)]"
              />
              {/* Edit button */}
              <button
                onClick={() => setIsCustomizerOpen(true)}
                className="absolute bottom-2 right-3 w-7 h-7 bg-white/90 rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-colors"
                data-testid="button-customize-fairy-tasks"
              >
                <Palette className="w-4 h-4 text-purple-600" />
              </button>
            </div>
            <h1 className="text-xl font-bold text-black tracking-wider uppercase drop-shadow-sm">Daily Tasks</h1>
            <p className="text-black/70 text-xs font-medium flex items-center gap-1 mt-1">
              <Sparkles className="w-3 h-3" />
              A little fairy help for your to-dos
              <Sparkles className="w-3 h-3" />
            </p>
          </motion.div>

          {/* Task Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative w-full bg-[#4a2878]/40 backdrop-blur-md border border-white/20 rounded-2xl p-3 flex flex-col gap-2 flex-1 mb-16 min-h-0"
          >
            {/* Seasonal Particles on Card */}
            <SeasonalParticles particleCount={8} variant="dark" />
            
            <h2 className="text-black text-xs font-bold uppercase tracking-widest pl-1">Today's Magic</h2>

            {/* Add Task Input */}
            <div className="flex flex-col gap-3 flex-shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addTask()}
                  placeholder="Add a new task..."
                  className="flex-1 bg-white/90 border border-white/20 rounded-full px-4 py-2.5 text-sm text-purple-900 placeholder:text-purple-400/60 focus:outline-none focus:ring-2 focus:ring-purple-300/50 transition-all"
                />
                <button
                  onClick={addTask}
                  disabled={createTaskMutation.isPending}
                  className="bg-gradient-to-br from-purple-200 to-purple-400 text-purple-900 rounded-full p-2.5 shadow-lg hover:scale-105 active:scale-95 transition-all font-bold disabled:opacity-50"
                  data-testid="button-add-task"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              
              {/* Priority Selector */}
              <div className="flex items-center gap-3 pl-2">
                <span className="text-xs text-purple-200/60 font-medium">Priority:</span>
                <div className="flex bg-white/5 rounded-full p-1 gap-1">
                  {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPriority(p)}
                      className={cn(
                        "px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-wide transition-all",
                        priority === p 
                          ? getPriorityColor(p).replace("bg-", "bg-opacity-100 bg-").replace("border-", "border-opacity-0 ")
                          : "text-white/40 hover:text-white/70"
                      )}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Task List */}
            <div className="flex-1 overflow-y-auto pr-1 mt-2 space-y-2" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(192, 132, 252, 0.5) transparent' }}>
              <AnimatePresence mode="popLayout">
                {isLoading ? (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="text-center text-white/30 text-sm py-8"
                  >
                    Loading your tasks...
                  </motion.div>
                ) : tasks.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="text-center text-white/30 text-sm py-8 italic"
                  >
                    No tasks yet. Time to rest? 🌙
                  </motion.div>
                ) : (
                  tasks.map((task) => (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                    >
                      <SwipeableTaskRow
                        task={task}
                        onToggle={() => toggleTask(task.id)}
                        onEdit={() => {
                          setEditingTask(task);
                          setEditTaskText(task.text);
                        }}
                        onDelete={() => deleteTask(task.id)}
                        getPriorityColor={getPriorityColor}
                      />
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            <p className="text-center text-[10px] text-white/40 mt-2">
              Swipe left to edit or delete
            </p>

          </motion.div>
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
                      updateTaskMutation.mutate({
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

      <FairyCustomizer
        page="tasks"
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
      />
    </div>
  );
}
