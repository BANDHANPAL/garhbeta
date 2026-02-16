import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Bookings from "./pages/Bookings";
import BusTimetable from "./pages/BusTimetable";
import TrainTimetable from "./pages/TrainTimetable";
import Admin from "./pages/Admin";
import Food from "./pages/Food";
import FoodAdmin from "./pages/FoodAdmin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/bustimetable" element={<BusTimetable />} />
          <Route path="/traintimetable" element={<TrainTimetable />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/food" element={<Food />} />
          <Route path="/foodadmin" element={<FoodAdmin />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
