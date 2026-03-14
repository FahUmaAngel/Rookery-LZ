import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SimulationProvider } from "@/context/SimulationContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Command from "./pages/Command";
import CommandBases from "./pages/CommandBases";
import CommandAircraft from "./pages/CommandAircraft";
import CommandRoadBase from "./pages/CommandRoadBase";
import CommandIncidents from "./pages/CommandIncidents";
import CommandCyber from "./pages/CommandCyber";
import CommandAuditLog from "./pages/CommandAuditLog";
import CommandAirTraffic from "./pages/CommandAirTraffic";
import LocalBase from "./pages/LocalBase";
import LocalAircraft from "./pages/LocalAircraft";
import LocalSchedule from "./pages/LocalSchedule";
import LocalWarehouse from "./pages/LocalWarehouse";
import LocalEmergency from "./pages/LocalEmergency";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <SimulationProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/command" element={<Command />} />
            <Route path="/command/bases" element={<CommandBases />} />
            <Route path="/command/aircraft" element={<CommandAircraft />} />
            <Route path="/command/roadbase" element={<CommandRoadBase />} />
            <Route path="/command/cyber" element={<CommandCyber />} />
            <Route path="/command/audit" element={<CommandAuditLog />} />
            <Route path="/command/incidents" element={<CommandIncidents />} />
            <Route path="/command/air-traffic" element={<CommandAirTraffic />} />
            <Route path="/base/:id" element={<LocalBase />} />
            <Route path="/base/:id/aircraft" element={<LocalAircraft />} />
            <Route path="/base/:id/schedule" element={<LocalSchedule />} />
            <Route path="/base/:id/warehouse" element={<LocalWarehouse />} />
            <Route path="/base/:id/emergency" element={<LocalEmergency />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </SimulationProvider>
  </QueryClientProvider>
);

export default App;
