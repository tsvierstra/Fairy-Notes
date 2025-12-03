import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus, Trash2, Pencil, Sparkles, Palette } from "lucide-react";
import fairyImage from "@assets/2F10D1D6-80EC-4C3C-B92C-A6E4E09AF50A_1764729356450.png";
import BottomMenu from "@/components/BottomMenu";
import FairyCustomizer from "@/components/FairyCustomizer";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { CalendarEvent, InsertCalendarEvent, FairyCustomization } from "@shared/schema";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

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

export default function Calendar() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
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

  // Fetch all events
  const { data: allEvents = [] } = useQuery<CalendarEvent[]>({
    queryKey: ["calendar"],
    queryFn: async () => {
      const res = await fetch("/api/calendar");
      if (!res.ok) throw new Error("Failed to fetch events");
      return res.json();
    },
  });

  // Create event mutation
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
      toast({ title: "Event added" });
    },
  });

  // Update event mutation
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
      toast({ title: "Event updated" });
    },
  });

  // Delete event mutation
  const deleteEventMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/calendar/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete event");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
      toast({ title: "Event deleted" });
    },
  });

  // Build calendar grid
  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const startDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    
    const days: { date: Date | null; isCurrentMonth: boolean }[] = [];
    
    // Empty slots for days before the first of the month
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push({ date: null, isCurrentMonth: false });
    }
    
    // Current month days only
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: new Date(currentYear, currentMonth, i),
        isCurrentMonth: true,
      });
    }
    
    return days;
  }, [currentYear, currentMonth]);

  // Events for selected date
  const selectedDateEvents = allEvents.filter(e => e.date === selectedDateKey);

  // Event dates for dots
  const eventDates = new Set(allEvents.map(e => e.date));

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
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
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#e0f7fa] to-[#80deea] p-4 font-sans relative overflow-hidden">
      
      {/* Background Ambient Light */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-cyan-300/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-teal-300/40 rounded-full blur-[120px]" />
      </div>

      {/* Phone Frame */}
      <div className="relative w-full max-w-[390px] h-[100dvh] max-h-[700px] bg-gradient-to-b from-[#b2ebf2] to-[#4dd0e1] rounded-[40px] shadow-2xl overflow-hidden border-[8px] border-[#80deea] ring-1 ring-white/20">
        
        {/* Decorative Sparkles */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(6)].map((_, i) => (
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
          
          {/* Header Text */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center mt-1"
          >
            <p className="text-black/70 text-[10px] font-medium flex items-center gap-1">
              <Sparkles className="w-2 h-2" />
              Keep track of your magical days
              <Sparkles className="w-2 h-2" />
            </p>
          </motion.div>

          {/* Calendar Card with Fairy sitting on top */}
          <div className="relative flex-1 mt-8 mb-14">
            {/* Fairy sitting on the card */}
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -top-10 left-1/2 -translate-x-1/2 z-20"
            >
              <div className="relative w-20 h-20">
                <div 
                  className="absolute inset-0 rounded-full blur-3xl opacity-30"
                  style={{ backgroundColor: customization?.glowColor || "#cffafe" }}
                />
                {/* Dress color ring effect */}
                <motion.div
                  className="absolute inset-2 rounded-full opacity-20"
                  style={{ backgroundColor: customization?.dressColor || "#06b6d4" }}
                  animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.25, 0.15] }}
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
                        top: `${50 + Math.sin(i * (2 * Math.PI / 8)) * 45}%`,
                        left: `${50 + Math.cos(i * (2 * Math.PI / 8)) * 45}%`,
                        backgroundColor: customization?.wingColor || "#67e8f9",
                        width: wingStyle === "sparkle" ? 5 : 3,
                        height: wingStyle === "sparkle" ? 5 : 3,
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
                  className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)] mix-blend-screen"
                />
                {/* Edit button */}
                <button
                  onClick={() => setIsCustomizerOpen(true)}
                  className="absolute -bottom-1 -right-1 w-6 h-6 bg-white/90 rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-colors"
                  data-testid="button-customize-fairy-calendar"
                >
                  <Palette className="w-3 h-3 text-cyan-600" />
                </button>
              </div>
            </motion.div>

            {/* Calendar Card */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="h-full bg-[#0097a7]/40 backdrop-blur-md border border-white/20 rounded-2xl p-2 pt-12 flex flex-col gap-2 overflow-hidden"
            >
            {/* Month Navigation */}
            <div className="flex items-center justify-between">
              <button
                onClick={handlePrevMonth}
                className="bg-white/15 hover:bg-white/25 text-black rounded-full p-1.5 transition-colors"
                data-testid="button-prev-month"
              >
                <ChevronLeft className="w-3 h-3" />
              </button>
              <span className="text-black font-semibold tracking-wide uppercase text-xs">
                {MONTHS[currentMonth]} {currentYear}
              </span>
              <button
                onClick={handleNextMonth}
                className="bg-white/15 hover:bg-white/25 text-black rounded-full p-1.5 transition-colors"
                data-testid="button-next-month"
              >
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="bg-white/20 rounded-lg p-1">
              <div className="grid grid-cols-7 gap-0.5 mb-0.5">
                {WEEKDAYS.map(day => (
                  <div key={day} className="text-center text-[10px] text-black font-semibold py-0.5">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-0.5">
                {calendarDays.map(({ date, isCurrentMonth }, index) => {
                  if (!date) {
                    return <div key={index} className="h-7" />;
                  }
                  const dateKey = formatDateKey(date.getFullYear(), date.getMonth(), date.getDate());
                  const isSelected = dateKey === selectedDateKey;
                  const hasEvents = eventDates.has(dateKey);
                  const isToday = dateKey === formatDateKey(today.getFullYear(), today.getMonth(), today.getDate());
                  
                  return (
                    <button
                      key={index}
                      onClick={() => setSelectedDate(date)}
                      className={cn(
                        "h-7 rounded-md relative flex items-center justify-center text-[10px] transition-all text-black",
                        isSelected && "bg-white/40 ring-1 ring-cyan-500",
                        !isSelected && "hover:bg-white/30",
                        isToday && !isSelected && "bg-cyan-200/50"
                      )}
                      data-testid={`day-${dateKey}`}
                    >
                      <span className="z-10">{date.getDate()}</span>
                      {hasEvents && (
                        <div className="absolute bottom-0.5 w-1 h-1 rounded-full bg-cyan-600 shadow-[0_0_4px_rgba(6,182,212,0.9)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Events Panel */}
            <div className="bg-[#00838f]/50 rounded-lg p-2 flex flex-col gap-1.5 flex-1 overflow-hidden">
              <div className="flex justify-between items-baseline">
                <span className="text-black text-[10px] font-bold uppercase tracking-widest">Events</span>
                <span className="text-black/70 text-[10px]">{formatDateLabel(selectedDate)}</span>
              </div>

              {/* Add Event */}
              <div className="flex gap-1">
                <input
                  type="text"
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  placeholder="New event..."
                  className="flex-1 rounded-full border-none px-2 py-1.5 text-xs outline-none text-cyan-900 bg-white/95"
                  data-testid="input-event-title"
                />
                <input
                  type="time"
                  value={newEventTime}
                  onChange={(e) => setNewEventTime(e.target.value)}
                  className="w-16 rounded-full border-none px-1 py-1.5 text-[10px] outline-none text-cyan-900 bg-white/95"
                  data-testid="input-event-time"
                />
                <button
                  onClick={handleAddEvent}
                  disabled={createEventMutation.isPending}
                  className="bg-gradient-to-br from-cyan-100 to-cyan-300 text-cyan-900 rounded-full px-2 py-1.5 text-xs font-semibold shadow-lg hover:brightness-105 transition-all disabled:opacity-50"
                  data-testid="button-add-event"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              {/* Events List */}
              <div className="flex-1 overflow-y-auto flex flex-col gap-1">
                {selectedDateEvents.length === 0 ? (
                  <p className="text-white/50 text-xs text-center py-2">No events for this day</p>
                ) : (
                  selectedDateEvents.map(event => (
                    <div
                      key={event.id}
                      className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2 text-sm"
                      data-testid={`event-${event.id}`}
                    >
                      {editingEvent?.id === event.id ? (
                        <>
                          <input
                            type="text"
                            value={editingEvent.title}
                            onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                            className="flex-1 bg-white rounded px-2 py-1 text-xs text-[#173247] outline-none"
                          />
                          <button
                            onClick={handleUpdateEvent}
                            className="bg-[#e4f6ff] text-[#062438] rounded-full px-2 py-1 text-xs"
                          >
                            Save
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="flex-1 flex flex-col">
                            <span className="text-white font-medium text-xs">{event.title}</span>
                            {event.time && (
                              <span className="text-white/70 text-xs">{event.time}</span>
                            )}
                          </div>
                          <button
                            onClick={() => setEditingEvent(event)}
                            className="bg-[#e4f6ff] text-[#062438] rounded-full p-1"
                            data-testid={`button-edit-event-${event.id}`}
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => deleteEventMutation.mutate(event.id)}
                            className="bg-[#ffd4d4] text-[#062438] rounded-full p-1"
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
