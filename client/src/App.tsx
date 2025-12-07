import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import AuthGuard from "@/components/AuthGuard";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Tasks from "@/pages/tasks";
import Journal from "@/pages/journal";
import Calendar from "@/pages/calendar";
import Tips from "@/pages/tips";
import Lantern from "@/pages/lantern";
import Wheel from "@/pages/wheel";
import Period from "@/pages/period";
import Food from "@/pages/food";
import Habits from "@/pages/habits";
import Progress from "@/pages/progress";
import Rest from "@/pages/rest";
import Profile from "@/pages/profile";
import Login from "@/pages/login";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/" component={Calendar} />
      <Route path="/affirmations" component={Home} />
      <Route path="/tasks" component={Tasks} />
      <Route path="/journal" component={Journal} />
      <Route path="/tips" component={Tips} />
      <Route path="/lantern" component={Lantern} />
      <Route path="/wheel" component={Wheel} />
      <Route path="/period" component={Period} />
      <Route path="/food" component={Food} />
      <Route path="/habits" component={Habits} />
      <Route path="/progress" component={Progress} />
      <Route path="/rest" component={Rest} />
      <Route path="/profile" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AuthGuard>
          <Router />
        </AuthGuard>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
