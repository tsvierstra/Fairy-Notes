import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus, Trash2, Pencil, Palette } from "lucide-react";
import fairyImage from "@assets/2F10D1D6-80EC-4C3C-B92C-A6E4E09AF50A_1764729356450.png";
import BottomMenu from "@/components/BottomMenu";
import FairyCustomizer from "@/components/FairyCustomizer";
import SeasonalParticles from "@/components/SeasonalParticles";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { CalendarEvent, InsertCalendarEvent, FairyCustomization } from "@shared/schema";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatDateKey(year: number, month: number, day: number) {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

function formatDateLabel(date: Date) {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatTime12Hour(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
}

function getStartOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatWeekRange(startOfWeek: Date): string {
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(endOfWeek.getDate() + 6);
  
  const startMonth = startOfWeek.toLocaleDateString(undefined, { month: "short" });
  const endMonth = endOfWeek.toLocaleDateString(undefined, { month: "short" });
  
  if (startMonth === endMonth) {
    return `${startMonth} ${startOfWeek.getDate()} - ${endOfWeek.getDate()}`;
  }
  return `${startMonth} ${startOfWeek.getDate()} - ${endMonth} ${endOfWeek.getDate()}`;
}

export default function Calendar() {
  const queryClient = useQueryClient();
  
  const today = new Date();
  const [weekStart, setWeekStart] = useState(getStartOfWeek(today));
  const [selectedDate, setSelectedDate] = useState(today);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventTime, setNewEventTime] = useState("");
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  const { data: customization } = useQuery<FairyCustomization>({
    queryKey: ["fairy-customization", "calendar"],
    queryFn: async () => {
      const res = await fetch("/api/fairy-customizations/calendar");
      if (!res.ok) throw new Error("Failed to fetch customization");
      return res.json();
    },
  });

  const selectedDateKey = formatDateKey(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate()
  );

  const { data: allEvents = [] } = useQuery<CalendarEvent[]>({
    queryKey: ["calendar"],
    queryFn: async () => {
      const res = await fetch("/api/calendar");
      if (!res.ok) throw new Error("Failed to fetch events");
      return res.json();
    },
  });

  const createEventMutation = useMutation({
    mutationFn: async (event: InsertCalendarEvent) => {
      const res = await fetch("/api/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event),
      });
      if (!res.ok) throw new Error("Failed to create event");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
      setNewEventTitle("");
      setNewEventTime("");
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<InsertCalendarEvent> }) => {
      const res = await fetch(`/api/calendar/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update event");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
      setEditingEvent(null);
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/calendar/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete event");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
  });

  const weekDays = useMemo(() => {
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      days.push(day);
    }
    return days;
  }, [weekStart]);

  const selectedDateEvents = allEvents.filter(e => e.date === selectedDateKey);
  const eventDates = new Set(allEvents.map(e => e.date));

  const handlePrevWeek = () => {
    const newStart = new Date(weekStart);
    newStart.setDate(newStart.getDate() - 7);
    setWeekStart(newStart);
    const newSelected = new Date(selectedDate);
    newSelected.setDate(newSelected.getDate() - 7);
    setSelectedDate(newSelected);
  };

  const handleNextWeek = () => {
    const newStart = new Date(weekStart);
    newStart.setDate(newStart.getDate() + 7);
    setWeekStart(newStart);
    const newSelected = new Date(selectedDate);
    newSelected.setDate(newSelected.getDate() + 7);
    setSelectedDate(newSelected);
  };

  const handleAddEvent = () => {
    if (!newEventTitle.trim()) return;
    createEventMutation.mutate({
      date: selectedDateKey,
      title: newEventTitle.trim(),
      time: newEventTime || null,
    });
  };

  const handleUpdateEvent = () => {
    if (!editingEvent) return;
    updateEventMutation.mutate({
      id: editingEvent.id,
      updates: {
        title: editingEvent.title,
        time: editingEvent.time,
      },
    });
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#f7fdfd] to-[#b8eff5] p-4 font-sans relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-cyan-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-teal-200/40 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-[390px] min-h-[600px] h-[min(100svh,700px)] bg-gradient-to-b from-[#e6f8fb] to-[#8be5ef] rounded-[40px] shadow-2xl border-[8px] border-[#b8eff5] ring-1 ring-white/20 flex flex-col overflow-hidden">
        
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

        <div className="relative z-10 flex flex-col p-3 flex-1 overflow-y-auto">

          <div className="relative flex-1 mt-12">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -top-14 left-1/2 -translate-x-1/2 z-20"
            >
              <div className="relative w-[7.7rem] h-[7.7rem]">
                <div 
                  className="absolute inset-0 rounded-full blur-2xl opacity-30"
                  style={{ backgroundColor: customization?.glowColor || "#cffafe" }}
                />
                <motion.div
                  className="absolute inset-9 rounded-full opacity-40"
                  style={{ backgroundColor: customization?.dressColor || "#06b6d4" }}
                  animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
                {[...Array(8)].map((_, i) => {
                  const wingStyle = customization?.wingStyle || "butterfly";
                  return (
                    <motion.div
                      key={i}
                      className="absolute"
                      style={{
                        top: `${50 + Math.sin(i * (2 * Math.PI / 8)) * 45}%`,
                        left: `${50 + Math.cos(i * (2 * Math.PI / 8)) * 45}%`,
                        backgroundColor: customization?.wingColor || "#67e8f9",
                        width: wingStyle === "sparkle" ? 8 : 6,
                        height: wingStyle === "sparkle" ? 8 : 6,
                        borderRadius: wingStyle === "dragonfly" ? "2px" : "50%",
                      }}
                      animate={{
                        opacity: [0.3, 1, 0.3],
                        scale: wingStyle === "sparkle" ? [0.3, 1.5, 0.3] : [0.5, 1.2, 0.5],
                        rotate: wingStyle === "dragonfly" ? [0, 180, 360] : 0,
                        boxShadow: [`0 0 4px ${customization?.wingColor || "#67e8f9"}`, `0 0 12px ${customization?.wingColor || "#67e8f9"}`, `0 0 4px ${customization?.wingColor || "#67e8f9"}`],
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
                <button
                  onClick={() => setIsCustomizerOpen(true)}
                  className="absolute bottom-5 -right-1 w-6 h-6 bg-white/90 rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-colors"
                  data-testid="button-customize-fairy-calendar"
                >
                  <Palette className="w-3 h-3 text-cyan-600" />
                </button>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="relative h-full bg-[#22b8c9]/30 backdrop-blur-md border border-white/20 rounded-2xl p-3 pt-12 flex flex-col gap-3 overflow-hidden"
            >
              <SeasonalParticles particleCount={8} />
            
              <div className="flex items-center justify-between">
                <button
                  onClick={handlePrevWeek}
                  className="bg-white/15 hover:bg-white/25 text-black rounded-full p-2 transition-colors"
                  data-testid="button-prev-week"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-black font-semibold tracking-wide text-sm">
                  {formatWeekRange(weekStart)}
                </span>
                <button
                  onClick={handleNextWeek}
                  className="bg-white/15 hover:bg-white/25 text-black rounded-full p-2 transition-colors"
                  data-testid="button-next-week"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-white/20 rounded-xl p-2">
                <div className="grid grid-cols-7 gap-1">
                  {weekDays.map((date, index) => {
                    const dateKey = formatDateKey(date.getFullYear(), date.getMonth(), date.getDate());
                    const isSelected = dateKey === selectedDateKey;
                    const hasEvents = eventDates.has(dateKey);
                    const isToday = dateKey === formatDateKey(today.getFullYear(), today.getMonth(), today.getDate());
                    
                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedDate(date)}
                        className={cn(
                          "flex flex-col items-center py-2 px-1 rounded-xl transition-all",
                          isSelected && "bg-white/50 ring-2 ring-cyan-500 shadow-lg",
                          !isSelected && "hover:bg-white/30",
                          isToday && !isSelected && "bg-cyan-200/50"
                        )}
                        data-testid={`day-${dateKey}`}
                      >
                        <span className="text-[10px] text-black/60 font-medium mb-1">
                          {WEEKDAYS[date.getDay()]}
                        </span>
                        <span className={cn(
                          "text-lg font-bold",
                          isSelected ? "text-cyan-700" : "text-black"
                        )}>
                          {date.getDate()}
                        </span>
                        {hasEvents && (
                          <div className="w-1.5 h-1.5 rounded-full bg-cyan-600 mt-1 shadow-[0_0_4px_rgba(6,182,212,0.9)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#00838f]/50 rounded-xl p-3 flex flex-col gap-2 flex-1 overflow-hidden">
                <div className="flex justify-between items-baseline">
                  <span className="text-black text-xs font-bold uppercase tracking-widest">Events</span>
                  <span className="text-black/70 text-xs">{formatDateLabel(selectedDate)}</span>
                </div>

                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    placeholder="New event..."
                    className="flex-1 rounded-full border-none px-3 py-2 text-sm outline-none text-cyan-900 bg-white/95"
                    data-testid="input-event-title"
                  />
                  <input
                    type="time"
                    value={newEventTime}
                    onChange={(e) => setNewEventTime(e.target.value)}
                    className="w-20 rounded-full border-none px-2 py-2 text-xs outline-none text-cyan-900 bg-white/95"
                    data-testid="input-event-time"
                  />
                  <button
                    onClick={handleAddEvent}
                    disabled={createEventMutation.isPending}
                    className="bg-gradient-to-br from-cyan-100 to-cyan-300 text-cyan-900 rounded-full px-3 py-2 text-sm font-semibold shadow-lg hover:brightness-105 transition-all disabled:opacity-50"
                    data-testid="button-add-event"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto flex flex-col gap-1.5">
                  {selectedDateEvents.length === 0 ? (
                    <p className="text-white/50 text-sm text-center py-4">No events for this day</p>
                  ) : (
                    selectedDateEvents.map(event => (
                      <div
                        key={event.id}
                        className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2.5"
                        data-testid={`event-${event.id}`}
                      >
                        {editingEvent?.id === event.id ? (
                          <>
                            <input
                              type="text"
                              value={editingEvent.title}
                              onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                              className="flex-1 bg-white rounded px-2 py-1 text-sm text-[#173247] outline-none"
                            />
                            <button
                              onClick={handleUpdateEvent}
                              className="bg-[#e4f6ff] text-[#062438] rounded-full px-3 py-1 text-xs font-semibold"
                            >
                              Save
                            </button>
                          </>
                        ) : (
                          <>
                            <div className="flex-1 flex flex-col">
                              <span className="text-white font-medium text-sm">{event.title}</span>
                              {event.time && (
                                <span className="text-white/70 text-xs">{formatTime12Hour(event.time)}</span>
                              )}
                            </div>
                            <button
                              onClick={() => setEditingEvent(event)}
                              className="bg-[#e4f6ff] text-[#062438] rounded-full p-1.5"
                              data-testid={`button-edit-event-${event.id}`}
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => deleteEventMutation.mutate(event.id)}
                              className="bg-[#ffd4d4] text-[#062438] rounded-full p-1.5"
                              data-testid={`button-delete-event-${event.id}`}
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
        
        <BottomMenu />
      </div>

      <FairyCustomizer
        page="calendar"
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
      />
    </div>
  );
}
