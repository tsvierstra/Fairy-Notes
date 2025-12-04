import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import BottomMenu from "@/components/BottomMenu";
import backgroundImage from "@assets/071D3D5B-0A7E-4251-9251-39027E640B68_1764815902203.png";

const HABITS = [
  { id: "water", name: "Drink Water" },
  { id: "movement", name: "Move Your Body" },
  { id: "me-time", name: "Me Time" },
];

function Flower({ level, index }: { level: number; index: number }) {
  const flowerColors = [
    { petal: "#FFD700", center: "#FF8C00" },
    { petal: "#FF69B4", center: "#FFB6C1" },
    { petal: "#9370DB", center: "#DDA0DD" },
  ];
  
  const color = flowerColors[index % flowerColors.length];
  
  const stemHeight = [18, 45, 70, 95][level];
  const showLeaves = level >= 1;
  const showBud = level === 2;
  const showBloom = level >= 3;
  const showSeed = level <= 1;

  return (
    <div className="relative w-20 h-28 flex flex-col items-center justify-end">
      <motion.div
        className="absolute bottom-5 w-1.5 rounded-full bg-gradient-to-b from-[#6ea764] to-[#46753f]"
        initial={{ height: 18 }}
        animate={{ height: stemHeight }}
        transition={{ duration: 0.475, ease: "easeOut" }}
        style={{ originY: 1 }}
      />
      
      {showLeaves && (
        <>
          <motion.div
            className="absolute w-5 h-3 rounded-[60%_40%_60%_40%] bg-gradient-to-r from-[#a8e6a3] to-[#6cab51]"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ 
              opacity: 1, 
              scale: 1,
              x: -12,
              rotate: -20,
            }}
            transition={{ duration: 0.38, delay: 0.19 }}
            style={{ bottom: `${25 + level * 8}px` }}
          />
          <motion.div
            className="absolute w-5 h-3 rounded-[40%_60%_40%_60%] bg-gradient-to-l from-[#a8e6a3] to-[#6cab51]"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ 
              opacity: 1, 
              scale: 1,
              x: 12,
              rotate: 20,
            }}
            transition={{ duration: 0.38, delay: 0.285 }}
            style={{ bottom: `${25 + level * 8}px` }}
          />
        </>
      )}
      
      {showSeed && (
        <motion.div
          className="absolute w-3 h-4 rounded-[60%_60%_50%_50%] bg-gradient-to-b from-[#d4a574] to-[#8b5a2b] shadow-md"
          initial={{ opacity: 1, scale: 1 }}
          animate={{ 
            opacity: level === 0 ? 1 : 0.6,
            scale: level === 0 ? 1 : 0.7,
            bottom: level === 0 ? 22 : 35,
          }}
          transition={{ duration: 0.38 }}
        />
      )}
      
      {showBud && (
        <motion.div
          className="absolute rounded-full shadow-lg"
          style={{ 
            background: `radial-gradient(circle at 30% 20%, white 0%, ${color.petal}88 50%, ${color.petal} 100%)`,
            boxShadow: `0 0 12px ${color.petal}80`,
          }}
          initial={{ opacity: 0, scale: 0.3, bottom: 50 }}
          animate={{ 
            opacity: 1, 
            scale: 1,
            bottom: 65,
            width: 20,
            height: 20,
          }}
          transition={{ duration: 0.475, type: "spring" }}
        />
      )}
      
      {showBloom && (
        <motion.div
          className="absolute flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.3, bottom: 60 }}
          animate={{ 
            opacity: 1, 
            scale: 1,
            bottom: 85,
          }}
          transition={{ duration: 0.57, type: "spring", bounce: 0.4 }}
        >
          <div className="relative w-12 h-12">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-5 h-5 rounded-full"
                style={{
                  background: `radial-gradient(circle at 30% 30%, white 0%, ${color.petal} 70%)`,
                  top: '50%',
                  left: '50%',
                  transformOrigin: 'center',
                  transform: `translate(-50%, -50%) rotate(${i * 45}deg) translateY(-10px)`,
                  boxShadow: `0 0 8px ${color.petal}60`,
                }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.095 * i, duration: 0.285 }}
              />
            ))}
            <motion.div
              className="absolute w-6 h-6 rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
              style={{
                background: `radial-gradient(circle at 30% 30%, #fff8dc 0%, ${color.center} 80%)`,
                boxShadow: `0 0 10px ${color.center}80`,
              }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.475, duration: 0.285, type: "spring" }}
            />
          </div>
        </motion.div>
      )}
      
      <div 
        className="w-full h-5 rounded-t-full bg-gradient-to-b from-[#8B4513] to-[#5D3A1A]"
        style={{ boxShadow: 'inset 0 -3px 6px rgba(0,0,0,0.3)' }}
      />
    </div>
  );
}

export default function Garden() {
  const { data: habits = [] } = useQuery({
    queryKey: ["/api/habits"],
    queryFn: async () => {
      const res = await fetch("/api/habits");
      if (!res.ok) throw new Error("Failed to fetch habits");
      return res.json();
    },
  });

  const getHabitLevel = (habitId: string) => {
    const habit = habits.find((h: any) => h.habitId === habitId);
    return habit?.level || 0;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#c7f4ff] via-[#f6ffe5] to-[#ffe8c9] flex items-center justify-center p-2">
      <div className="w-full max-w-[390px] min-h-[720px] rounded-[26px] shadow-2xl overflow-hidden relative flex flex-col">
        <img 
          src={backgroundImage}
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/10" />
        
        <div className="flex-1" />
        
        <div className="relative z-10 flex justify-around items-end px-4 pb-2 mb-16">
          {HABITS.map((habit, index) => (
            <div key={habit.id} className="flex flex-col items-center gap-1">
              <Flower level={getHabitLevel(habit.id)} index={index} />
              <span className="text-[10px] font-medium text-[#2f3a22] bg-white/70 px-2 py-0.5 rounded-full shadow-sm">
                {habit.name.split(' ')[0]}
              </span>
            </div>
          ))}
        </div>

        <BottomMenu />
      </div>
    </div>
  );
}
