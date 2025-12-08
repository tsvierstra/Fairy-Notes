import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import BottomMenu from "@/components/BottomMenu";
import SeasonalParticles from "@/components/SeasonalParticles";
import { Slider } from "@/components/ui/slider";
import type { PeriodEntry } from "@shared/schema";

type FlowType = "period" | "light" | "heavy" | null;

function PainLevelTracker({ periodEntries, onSavePain }: { 
  periodEntries: PeriodEntry[]; 
  onSavePain: (date: string, painLevel: number | null) => void;
}) {
  const today = new Date().toISOString().split("T")[0];
  const todayEntry = periodEntries.find(e => e.date === today);
  const [painLevel, setPainLevel] = useState(todayEntry?.painLevel ?? 0);

  const getPainLabel = (level: number) => {
    if (level === 0) return "No pain";
    if (level <= 2) return "Mild";
    if (level <= 4) return "Moderate";
    if (level <= 6) return "Uncomfortable";
    if (level <= 8) return "Severe";
    return "Intense";
  };

  const getPainColor = (level: number) => {
    if (level === 0) return "#a8e6cf";
    if (level <= 2) return "#dcedc1";
    if (level <= 4) return "#ffd3b6";
    if (level <= 6) return "#ffaaa5";
    if (level <= 8) return "#ff8b94";
    return "#c44569";
  };

  return (
    <div className="bg-white/95 rounded-2xl p-3 shadow-lg">
      <h2 className="font-semibold text-[#9b436d] text-sm mb-2" data-testid="text-pain-title">
        Pain Level Today
      </h2>
      <div className="flex items-center gap-3">
        <div 
          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md"
          style={{ backgroundColor: getPainColor(painLevel) }}
          data-testid="display-pain-level"
        >
          {painLevel}
        </div>
        <div className="flex-1">
          <Slider
            value={[painLevel]}
            onValueChange={(val) => setPainLevel(val[0])}
            onValueCommit={(val) => onSavePain(today, val[0] === 0 ? null : val[0])}
            max={10}
            step={1}
            className="w-full"
            data-testid="slider-pain-level"
          />
        </div>
        <span className="text-xs text-black/60 w-20 text-right" data-testid="text-pain-label">
          {getPainLabel(painLevel)}
        </span>
      </div>
    </div>
  );
}

export default function Period() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const queryClient = useQueryClient();

  const { data: periodEntries = [] } = useQuery<PeriodEntry[]>({
    queryKey: ["/api/period"],
  });

  const saveMutation = useMutation({
    mutationFn: async ({ date, flowType, painLevel }: { date: string; flowType: FlowType; painLevel?: number | null }) => {
      if (flowType === null) {
        await fetch(`/api/period/${date}`, { method: "DELETE" });
        return null;
      }
      const res = await fetch("/api/period", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, flowType, painLevel }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/period"] });
    },
  });

  const savePainMutation = useMutation({
    mutationFn: async ({ date, painLevel }: { date: string; painLevel: number | null }) => {
      const res = await fetch("/api/period/pain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, painLevel }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/period"] });
    },
  });

  const entriesMap = useMemo(() => {
    const map = new Map<string, FlowType>();
    periodEntries.forEach((entry) => {
      map.set(entry.date, entry.flowType as FlowType);
    });
    return map;
  }, [periodEntries]);

  const cycleStats = useMemo(() => {
    const sortedDates = periodEntries
      .map((e) => e.date)
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    
    if (sortedDates.length === 0) {
      return { lastStart: null, avgLength: null, nextStart: null };
    }

    const periodStarts: string[] = [];
    let prevDate: Date | null = null;
    
    sortedDates.forEach((dateStr) => {
      const date = new Date(dateStr);
      if (!prevDate || (date.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24) > 7) {
        periodStarts.push(dateStr);
      }
      prevDate = date;
    });

    const lastStart = periodStarts.length > 0 ? periodStarts[periodStarts.length - 1] : null;
    
    let avgLength: number | null = null;
    if (periodStarts.length >= 2) {
      const gaps: number[] = [];
      for (let i = 1; i < periodStarts.length; i++) {
        const diff = (new Date(periodStarts[i]).getTime() - new Date(periodStarts[i - 1]).getTime()) / (1000 * 60 * 60 * 24);
        gaps.push(diff);
      }
      avgLength = Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length);
    }

    let nextStart: string | null = null;
    if (lastStart && avgLength) {
      const next = new Date(lastStart);
      next.setDate(next.getDate() + avgLength);
      nextStart = next.toISOString().split("T")[0];
    }

    return { lastStart, avgLength, nextStart };
  }, [periodEntries]);

  const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startDay = monthStart.getDay();
  const daysInMonth = monthEnd.getDate();

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDayClick = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const currentFlow = entriesMap.get(dateStr);
    
    const flowCycle: FlowType[] = [null, "period", "light", "heavy"];
    const currentIndex = flowCycle.indexOf(currentFlow || null);
    const nextFlow = flowCycle[(currentIndex + 1) % flowCycle.length];
    
    saveMutation.mutate({ date: dateStr, flowType: nextFlow });
  };

  const getFlowIcon = (flowType: FlowType) => {
    switch (flowType) {
      case "period":
        return <img src="/images/flow-drop.png" alt="Period" className="w-6 h-6" />;
      case "light":
        return <img src="/images/rose-light.png" alt="Light flow" className="w-6 h-6" />;
      case "heavy":
        return <img src="/images/rose-heavy.png" alt="Heavy flow" className="w-6 h-6" />;
      default:
        return null;
    }
  };

  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const monthName = currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4"
      style={{
        background: "radial-gradient(circle at top, #ffeaf5 0%, #ffd6e8 35%, #ffccdd 70%, #ffb9cf 100%)",
      }}
    >
      <div className="relative w-full max-w-[390px] min-h-[100svh] rounded-[40px] shadow-2xl border-[8px] border-[#f7a5c1] ring-1 ring-white/20 overflow-hidden flex flex-col"
        style={{
          background: "linear-gradient(180deg, #fff9fb 0%, #ffeaf3 40%, #ffe0ed 100%)",
        }}
      >
        <SeasonalParticles particleCount={10} />
        <div className="p-4 pb-1 flex flex-col justify-between flex-1 relative z-10">
          <div className="text-center mb-2 md:mt-[15%]">
            <h1 className="text-lg font-bold tracking-[0.15em] uppercase text-[#8b355b]" data-testid="text-title">
              Period Tracker
            </h1>
            <p className="text-sm text-black/70">Tap a day to mark your flow</p>
          </div>

          <div className="bg-white/95 rounded-2xl p-2.5 shadow-lg relative overflow-hidden" style={{ transform: 'scale(1.02)', transformOrigin: 'top center' }}>
            <div className="flex items-center justify-between mb-2 relative z-10">
              <button
                onClick={prevMonth}
                className="bg-[#ffd2e6] text-[#6e3855] px-3 py-1 rounded-full text-sm"
                data-testid="button-prev-month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-semibold text-black" data-testid="text-month">{monthName}</span>
              <button
                onClick={nextMonth}
                className="bg-[#ffd2e6] text-[#6e3855] px-3 py-1 rounded-full text-sm"
                data-testid="button-next-month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-xs mb-1">
              {dayNames.map((day) => (
                <div key={day} className="text-center font-semibold text-black/60 py-1">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: startDay }).map((_, i) => (
                <div key={`empty-${i}`} className="h-7" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const flowType = entriesMap.get(dateStr);
                
                return (
                  <motion.button
                    key={day}
                    onClick={() => handleDayClick(day)}
                    className="h-7 rounded-lg flex items-center justify-center relative hover:bg-[#ffe7f4] transition-colors"
                    whileTap={{ scale: 0.95 }}
                    data-testid={`button-day-${day}`}
                  >
                    <span className="text-xs text-black font-medium z-10">{day}</span>
                    <AnimatePresence>
                      {flowType && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.5 }}
                          className="absolute inset-0 flex items-center justify-center"
                        >
                          {getFlowIcon(flowType)}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>
                );
              })}
            </div>

            <div className="flex gap-3 flex-wrap text-xs mt-3 pt-2 border-t border-pink-100">
              <div className="flex items-center gap-1">
                <img src="/images/flow-drop.png" alt="" className="w-5 h-5" />
                <span className="text-black">Period</span>
              </div>
              <div className="flex items-center gap-1">
                <img src="/images/rose-light.png" alt="" className="w-5 h-5" />
                <span className="text-black">Light</span>
              </div>
              <div className="flex items-center gap-1">
                <img src="/images/rose-heavy.png" alt="" className="w-5 h-5" />
                <span className="text-black">Heavy</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1 mt-2 md:-mt-[10%]">
            <div className="bg-white/95 rounded-2xl p-3 shadow-lg relative overflow-hidden">
              <img
                src="/images/fairy-rose.png"
                alt="Fairy"
                className="absolute bottom-0 left-1/2 w-28 pointer-events-none"
                style={{ transform: 'translateX(-35%)', opacity: 0.35 }}
              />
              <h2 className="font-semibold text-[#9b436d] text-sm mb-2 relative z-10" data-testid="text-summary-title">
                Cycle Summary
              </h2>
              <div className="flex flex-col gap-1.5 text-sm relative z-10">
                <div className="flex justify-between text-black">
                  <span>Last period start:</span>
                  <span data-testid="text-last-start">{formatDate(cycleStats.lastStart)}</span>
                </div>
                <div className="flex justify-between text-black">
                  <span>Avg cycle length:</span>
                  <span data-testid="text-avg-length">{cycleStats.avgLength ? `${cycleStats.avgLength} days` : "—"}</span>
                </div>
                <div className="flex justify-between text-black">
                  <span>Predicted next:</span>
                  <span data-testid="text-next-start">{formatDate(cycleStats.nextStart)}</span>
                </div>
              </div>
            </div>

            <PainLevelTracker 
              periodEntries={periodEntries}
              onSavePain={(date, painLevel) => savePainMutation.mutate({ date, painLevel })}
            />
          </div>
        </div>

        <BottomMenu />
      </div>
    </div>
  );
}
