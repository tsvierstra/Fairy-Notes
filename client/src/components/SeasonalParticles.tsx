import { motion } from "framer-motion";
import { useMemo, useState, useEffect } from "react";
import { getCurrentSeason, type Season } from "@/lib/seasonal";

function getStoredSeason(): Season {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('seasonal-theme');
    if (stored && ['spring', 'summer', 'autumn', 'winter'].includes(stored)) {
      return stored as Season;
    }
  }
  return getCurrentSeason();
}

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  rotation: number;
}

function generateParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * -20 - 10,
    size: (Math.random() * 8 + 6) * 1.05,
    delay: Math.random() * 5,
    duration: Math.random() * 8 + 8,
    rotation: Math.random() * 360,
  }));
}

function CherryBlossom({ particle }: { particle: Particle }) {
  return (
    <motion.div
      key={particle.id}
      className="absolute pointer-events-none"
      style={{
        left: `${particle.x}%`,
        top: `${particle.y}%`,
        width: particle.size,
        height: particle.size,
      }}
      initial={{ y: 0, rotate: 0, opacity: 0 }}
      animate={{
        y: ["0vh", "110vh"],
        x: [0, Math.sin(particle.id) * 30, 0],
        rotate: [0, 360, 720],
        opacity: [0, 1, 1, 0],
      }}
      transition={{
        duration: particle.duration,
        delay: particle.delay,
        repeat: Infinity,
        ease: "linear",
      }}
    >
      <svg viewBox="0 0 24 24" className="w-full h-full">
        <path
          d="M12 2C12 2 8 6 8 10C8 12 10 14 12 14C14 14 16 12 16 10C16 6 12 2 12 2Z"
          fill="#fda4af"
          opacity={0.8}
        />
        <path
          d="M12 2C12 2 16 6 20 6C22 6 22 8 20 10C16 10 12 14 12 14C12 14 8 10 4 10C2 10 2 8 4 6C8 6 12 2 12 2Z"
          fill="#fecdd3"
          opacity={0.6}
        />
      </svg>
    </motion.div>
  );
}

function SpringFlower({ particle }: { particle: Particle }) {
  const flowerColors = ["#f472b6", "#a78bfa", "#60a5fa", "#fbbf24", "#fb7185"];
  const color = flowerColors[particle.id % flowerColors.length];
  
  return (
    <motion.div
      key={particle.id}
      className="absolute pointer-events-none"
      style={{
        left: `${particle.x}%`,
        top: `${particle.y}%`,
        width: particle.size * 1.3,
        height: particle.size * 1.3,
      }}
      initial={{ y: 0, rotate: 0, opacity: 0, scale: 0.5 }}
      animate={{
        y: ["0vh", "110vh"],
        x: [0, Math.sin(particle.id * 2) * 25, 0],
        rotate: [0, 180, 360],
        opacity: [0, 1, 1, 0],
        scale: [0.5, 1, 0.8],
      }}
      transition={{
        duration: particle.duration * 1.1,
        delay: particle.delay + 0.5,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <svg viewBox="0 0 24 24" className="w-full h-full">
        <circle cx="12" cy="6" r="4" fill={color} opacity={0.8} />
        <circle cx="6" cy="12" r="4" fill={color} opacity={0.8} />
        <circle cx="18" cy="12" r="4" fill={color} opacity={0.8} />
        <circle cx="8" cy="18" r="4" fill={color} opacity={0.8} />
        <circle cx="16" cy="18" r="4" fill={color} opacity={0.8} />
        <circle cx="12" cy="12" r="3" fill="#fef08a" />
      </svg>
    </motion.div>
  );
}

function FallingLeaf({ particle }: { particle: Particle }) {
  const leafColors = ["#fb923c", "#f97316", "#ea580c", "#c2410c", "#fbbf24"];
  const color = leafColors[particle.id % leafColors.length];
  
  return (
    <motion.div
      key={particle.id}
      className="absolute pointer-events-none"
      style={{
        left: `${particle.x}%`,
        top: `${particle.y}%`,
        width: particle.size * 1.5,
        height: particle.size * 1.5,
      }}
      initial={{ y: 0, rotate: particle.rotation, opacity: 0 }}
      animate={{
        y: ["0vh", "110vh"],
        x: [0, Math.sin(particle.id) * 50, Math.cos(particle.id) * 30, 0],
        rotate: [particle.rotation, particle.rotation + 180, particle.rotation + 360],
        opacity: [0, 1, 1, 0],
      }}
      transition={{
        duration: particle.duration * 1.2,
        delay: particle.delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <svg viewBox="0 0 24 24" className="w-full h-full">
        <path
          d="M12 2C12 2 6 8 6 14C6 18 9 22 12 22C15 22 18 18 18 14C18 8 12 2 12 2Z"
          fill={color}
          opacity={0.85}
        />
        <path
          d="M12 6V18M9 10L12 12L15 10M9 14L12 16L15 14"
          stroke={color}
          strokeWidth="0.5"
          fill="none"
          opacity={0.3}
        />
      </svg>
    </motion.div>
  );
}

function Snowflake({ particle, variant = "light" }: { particle: Particle; variant?: "light" | "dark" }) {
  const isWhite = variant === "dark";
  const strokeColor = isWhite ? "#ffffff" : "#60a5fa";
  const fillColor = isWhite ? "#f0f9ff" : "#93c5fd";
  const shadowColor = isWhite ? "rgba(255,255,255,0.6)" : "rgba(100,150,200,0.5)";
  
  return (
    <motion.div
      key={particle.id}
      className="absolute pointer-events-none"
      style={{
        left: `${particle.x}%`,
        top: `${particle.y}%`,
        width: particle.size * 1.1,
        height: particle.size * 1.1,
        filter: `drop-shadow(0 2px 4px ${shadowColor})`,
      }}
      initial={{ y: 0, opacity: 0 }}
      animate={{
        y: ["0vh", "110vh"],
        x: [0, Math.sin(particle.id * 0.5) * 20, 0],
        rotate: [0, 180, 360],
        opacity: [0, 1, 1, 0],
      }}
      transition={{
        duration: particle.duration * 1.5,
        delay: particle.delay,
        repeat: Infinity,
        ease: "linear",
      }}
    >
      <svg viewBox="0 0 24 24" className="w-full h-full">
        <path
          d="M12 2V22M2 12H22M5 5L19 19M19 5L5 19"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="2.5" fill={fillColor} />
      </svg>
    </motion.div>
  );
}

function SunRay({ particle }: { particle: Particle }) {
  return (
    <motion.div
      key={particle.id}
      className="absolute pointer-events-none rounded-full"
      style={{
        left: `${particle.x}%`,
        top: `${20 + Math.random() * 60}%`,
        width: particle.size * 0.5,
        height: particle.size * 0.5,
        backgroundColor: "#fde047",
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{
        scale: [0.5, 1.5, 0.5],
        opacity: [0.2, 0.6, 0.2],
      }}
      transition={{
        duration: particle.duration * 0.5,
        delay: particle.delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  );
}

function BlueBird({ particle }: { particle: Particle }) {
  const startY = 20 + (particle.id % 5) * 15;
  
  return (
    <motion.div
      key={particle.id}
      className="absolute pointer-events-none"
      style={{
        left: "-10%",
        top: `${startY}%`,
        width: particle.size * 2,
        height: particle.size * 2,
      }}
      initial={{ x: 0, opacity: 0 }}
      animate={{
        x: ["0vw", "120vw"],
        y: [0, Math.sin(particle.id) * 30, Math.cos(particle.id) * 20, 0],
        opacity: [0, 1, 1, 1, 0],
      }}
      transition={{
        duration: particle.duration * 1.5,
        delay: particle.delay * 2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <svg viewBox="0 0 32 24" className="w-full h-full">
        <ellipse cx="16" cy="12" rx="10" ry="6" fill="#38bdf8" />
        <circle cx="24" cy="10" r="4" fill="#38bdf8" />
        <circle cx="26" cy="9" r="1.5" fill="#1e293b" />
        <path d="M28 10L32 9L28 11Z" fill="#fbbf24" />
        <path d="M6 12C6 12 2 8 0 10C2 12 6 12 6 12Z" fill="#0ea5e9" />
        <path d="M6 12C6 12 2 16 0 14C2 12 6 12 6 12Z" fill="#0ea5e9" />
        <ellipse cx="14" cy="16" rx="3" ry="2" fill="#7dd3fc" opacity={0.6} />
      </svg>
    </motion.div>
  );
}

interface SeasonalParticlesProps {
  particleCount?: number;
  season?: Season;
  variant?: "light" | "dark";
}

export default function SeasonalParticles({ 
  particleCount = 12,
  season: overrideSeason,
  variant = "light"
}: SeasonalParticlesProps) {
  const [userSeason, setUserSeason] = useState<Season>(() => getStoredSeason());
  
  useEffect(() => {
    const handleSeasonChange = (e: CustomEvent<Season>) => {
      setUserSeason(e.detail);
    };
    
    window.addEventListener('seasonChange', handleSeasonChange as EventListener);
    return () => window.removeEventListener('seasonChange', handleSeasonChange as EventListener);
  }, []);
  
  const season = overrideSeason || userSeason;
  const particles = useMemo(() => generateParticles(particleCount), [particleCount]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-20">
      {particles.map((particle) => {
        switch (season) {
          case "spring":
            return particle.id % 2 === 0 
              ? <CherryBlossom key={particle.id} particle={particle} />
              : <SpringFlower key={particle.id} particle={particle} />;
          case "autumn":
            return <FallingLeaf key={particle.id} particle={particle} />;
          case "winter":
            return <Snowflake key={particle.id} particle={particle} variant={variant} />;
          case "summer":
            return particle.id % 3 === 0 
              ? <BlueBird key={particle.id} particle={particle} />
              : <SunRay key={particle.id} particle={particle} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
