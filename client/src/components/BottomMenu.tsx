import { Link, useLocation } from "wouter";
import { Sparkles, ListTodo, BookHeart, CalendarDays, Lightbulb, Flame, Disc, Flower2, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function BottomMenu() {
  const [location] = useLocation();

  const navItems = [
    { href: "/calendar", icon: CalendarDays, label: "Calendar" },
    { href: "/tasks", icon: ListTodo, label: "Tasks" },
    { href: "/journal", icon: BookHeart, label: "Journal" },
    { href: "/", icon: Sparkles, label: "Affirm" },
    { href: "/lantern", icon: Flame, label: "Wishes" },
    { href: "/wheel", icon: Disc, label: "Wheel" },
    { href: "/garden", icon: Flower2, label: "Garden" },
    { href: "/period", icon: Heart, label: "Period" },
    { href: "/tips", icon: Lightbulb, label: "Tips" },
  ];

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[95%] max-w-[360px] z-50">
      <div className="flex items-center justify-center gap-1 bg-amber-50/95 backdrop-blur-xl border border-amber-200/30 rounded-full px-2 py-1.5 shadow-2xl">
        {navItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link key={item.href} href={item.href}>
              <div 
                className="relative flex flex-col items-center justify-center w-9 h-10 cursor-pointer group"
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-white/10 rounded-lg -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                
                <Icon 
                  className={cn(
                    "w-4 h-4 transition-all duration-300 mb-0.5",
                    isActive 
                      ? "text-black scale-110 drop-shadow-[0_0_8px_rgba(0,0,0,0.3)]" 
                      : "text-black/50 group-hover:text-black/80"
                  )} 
                />
                
                <span className={cn(
                  "text-[7px] font-medium tracking-wide transition-colors duration-300",
                  isActive ? "text-black" : "text-black/50"
                )}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
