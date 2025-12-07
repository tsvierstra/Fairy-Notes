import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated && location !== "/login") {
      setLocation("/login");
    }
  }, [isLoading, isAuthenticated, location, setLocation]);

  if (isLoading) {
    return (
      <div className="w-full min-h-[600px] h-[min(100svh,700px)] max-w-[390px] mx-auto flex flex-col items-center justify-center bg-gradient-to-b from-violet-300/50 to-violet-500/60">
        <div className="w-10 h-10 border-4 border-violet-400 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-black/70">Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated && location !== "/login") {
    return null;
  }

  return <>{children}</>;
}
