import { Link, useLocation } from "wouter";
import { Sparkles, ListTodo, BookHeart, CalendarDays, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function BottomMenu() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Sparkles, label: "Affirm" },
    { href: "/tasks", icon: ListTodo, label: "Tasks" },
    { href: "/journal", icon: BookHeart, label: "Journal" },
    { href: "/calendar", icon: CalendarDays, label: "Calendar" },
    { href: "/tips", icon: Lightbulb, label: "Tips" },
  ];

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[95%] max-w-[360px] z-50">
      <div className="flex items-center justify-around bg-white/10 backdrop-blur-xl border border-white/20 rounded-full px-2 py-1.5 shadow-2xl">
        {navItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link key={item.href} href={item.href}>
              <div 
                className="relative flex flex-col items-center justify-center w-11 h-10 cursor-pointer group"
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
                      ? "text-white scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" 
                      : "text-white/50 group-hover:text-white/80"
                  )} 
                />
                
                <span className={cn(
                  "text-[7px] font-medium tracking-wide transition-colors duration-300",
                  isActive ? "text-white" : "text-white/50"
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
