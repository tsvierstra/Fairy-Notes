import BottomMenu from "@/components/BottomMenu";
import backgroundImage from "@assets/EBEC9FEB-3B4F-4CCB-B449-74C65441DEB0_1764814764525.png";

export default function Garden() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#c7f4ff] via-[#f6ffe5] to-[#ffe8c9] flex items-center justify-center p-2">
      <div className="w-full max-w-[390px] min-h-[720px] rounded-[26px] shadow-2xl overflow-hidden relative flex flex-col">
        <img 
          src={backgroundImage}
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20" />
        
        <div className="flex-1" />

        <BottomMenu />
      </div>
    </div>
  );
}
