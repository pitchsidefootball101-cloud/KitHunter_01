import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GameContainer } from "@/components/GameContainer";
import { HowItWorks } from "@/pages/HowItWorks";
import { Terms } from "@/pages/Terms";
import { Partners } from "@/pages/Partners";
import { AdminDashboard } from "@/pages/AdminDashboard";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function NotFound() {
  return (
    <div className="h-screen w-full bg-void flex items-center justify-center text-bone font-bebas text-2xl">
      404 — LOST IN THE TUNNEL
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Switch>
            <Route path="/" component={GameContainer} />
            <Route path="/how-it-works" component={HowItWorks} />
            <Route path="/terms" component={Terms} />
            <Route path="/partners" component={Partners} />
            <Route path="/sys/admin" component={AdminDashboard} />
            <Route path="*" component={NotFound} />
          </Switch>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
