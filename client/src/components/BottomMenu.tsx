import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Sparkles, BookHeart, CalendarDays, Lightbulb, Flame, Disc, Heart, MoreHorizontal, X, UtensilsCrossed, Star, CheckSquare, Share2, Moon, User, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";

export default function BottomMenu() {
  const [location] = useLocation();
  const [showMore, setShowMore] = useState(false);
  const { isAuthenticated } = useAuth();

  const primaryItems = [
    { href: "/", icon: CalendarDays, label: "Calendar" },
    { href: "/tasks", icon: CheckSquare, label: "Tasks" },
    { href: "/journal", icon: BookHeart, label: "Journal" },
    { href: "/affirmations", icon: Sparkles, label: "Affirm" },
    { href: "/tips", icon: Lightbulb, label: "Tips" },
  ];

  const baseSecondaryItems = [
    { href: "/lantern", icon: Flame, label: "Wishes" },
    { href: "/wheel", icon: Disc, label: "Wheel" },
    { href: "/habits", icon: Star, label: "Habits" },
    { href: "/period", icon: Heart, label: "Period" },
    { href: "/food", icon: UtensilsCrossed, label: "Food" },
    { href: "/rest", icon: Moon, label: "Rest" },
    { href: "/progress", icon: Share2, label: "Share" },
  ];

  const secondaryItems = isAuthenticated 
    ? [...baseSecondaryItems, { href: "/profile", icon: User, label: "Profile" }]
    : [...baseSecondaryItems, { href: "/login", icon: LogIn, label: "Sign In" }];

  const isSecondaryActive = secondaryItems.some(item => item.href === location);

  return (
    <>
      <AnimatePresence>
        {showMore && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm z-40"
              onClick={() => setShowMore(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", bounce: 0.3, duration: 0.4 }}
              className="absolute bottom-20 left-1/2 -translate-x-1/2 z-50"
            >
              <div className="bg-gradient-to-br from-purple-100/95 to-pink-100/95 backdrop-blur-xl border border-purple-200/50 rounded-2xl p-4 shadow-2xl">
                <div className="flex flex-wrap justify-center gap-2 max-w-[240px]">
                  {secondaryItems.map((item) => {
                    const isActive = location === item.href;
                    const Icon = item.icon;
                    
                    return (
                      <Link key={item.href} href={item.href}>
                        <div 
                          className="flex flex-col items-center justify-center w-14 h-14 cursor-pointer group"
                          data-testid={`nav-${item.label.toLowerCase()}`}
                          onClick={() => setShowMore(false)}
                        >
                          <div className={cn(
                            "p-2 rounded-xl transition-all duration-300",
                            isActive 
                              ? "bg-white/80 shadow-lg" 
                              : "bg-white/40 group-hover:bg-white/60"
                          )}>
                            <Icon 
                              className={cn(
                                "w-5 h-5 transition-all duration-300",
                                isActive 
                                  ? "text-purple-600 scale-110" 
                                  : "text-black/60 group-hover:text-black/80"
                              )} 
                            />
                          </div>
                          <span className={cn(
                            "text-[9px] font-medium mt-1 transition-colors duration-300",
                            isActive ? "text-purple-700" : "text-black/60"
                          )}>
                            {item.label}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="sticky bottom-0 left-0 right-0 z-50 mt-auto pb-4 pt-2 flex justify-center">
        <div className="w-[95%] max-w-[340px]">
          <div className="flex items-center justify-around bg-amber-50/95 backdrop-blur-xl border border-amber-200/30 rounded-full px-3 py-1.5 shadow-2xl">
            {primaryItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              
              return (
                <Link key={item.href} href={item.href}>
                  <div 
                    className="relative flex flex-col items-center justify-center w-12 h-10 cursor-pointer group"
                    data-testid={`nav-${item.label.toLowerCase()}`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute inset-0 bg-white/30 rounded-lg -z-10"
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
                      "text-[8px] font-medium tracking-wide transition-colors duration-300",
                      isActive ? "text-black" : "text-black/50"
                    )}>
                      {item.label}
                    </span>
                  </div>
                </Link>
              );
            })}

            <div 
              className="relative flex flex-col items-center justify-center w-12 h-10 cursor-pointer group"
              data-testid="nav-more"
              onClick={() => setShowMore(!showMore)}
            >
              {isSecondaryActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-white/30 rounded-lg -z-10"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              
              <motion.div
                animate={{ rotate: showMore ? 90 : 0 }}
                transition={{ duration: 0.2 }}
              >
                {showMore ? (
                  <X className="w-4 h-4 text-purple-600 mb-0.5" />
                ) : (
                  <MoreHorizontal 
                    className={cn(
                      "w-4 h-4 transition-all duration-300 mb-0.5",
                      isSecondaryActive 
                        ? "text-purple-600 scale-110" 
                        : "text-black/50 group-hover:text-black/80"
                    )} 
                  />
                )}
              </motion.div>
              
              <span className={cn(
                "text-[8px] font-medium tracking-wide transition-colors duration-300",
                isSecondaryActive ? "text-purple-600" : "text-black/50"
              )}>
                More
              </span>

              {isSecondaryActive && !showMore && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-purple-500 rounded-full" />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
