import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { PlaneTakeoff, PlaneLanding, Clock, MapPin, Hash, AlertTriangle, Activity } from "lucide-react";
import { api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";
import { getBaseById } from "@/data/mockData";
import { cn } from "@/lib/utils";

// Types
interface Base {
  id: string;
  name: string;
  level: string;
  status: string;
}

interface Aircraft {
  id: string;
  type: string;
  designation: string;
  role: string;
  status: string;
  currentBaseId: string;
  targetBaseId?: string;
  maintenanceETA?: string;
}

interface ScheduleEvent {
  id: string;
  baseId: string;
  title: string;
  type: string;
  startTime: string;
  endTime: string;
  aircraftId?: string;
  description: string;
  location?: string;
  flightNumber?: string;
}

export default function CommandAirTraffic() {
  const [schedule, setSchedule] = useState<ScheduleEvent[]>([]);
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    Promise.all([
      api.getSchedule(),
      api.getAircraft(),
    ]).then(([schedData, acData]) => {
      setSchedule(schedData);
      setAircraft(acData);
      setLoading(false);
    }).catch(err => {
      console.error("Failed to load air traffic data:", err);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  useSimRefresh(fetchData);

  const getBaseName = (id: string) => {
    const base = getBaseById(id);
    return base ? base.name : id;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background tactical-grid">
        <Navbar title="Central Command" subtitle="Air Traffic" />
        <main className="flex-1 p-6 md:p-8 flex items-center justify-center">
          <p className="font-mono text-muted-foreground tracking-widest animate-pulse">SYNCHRONIZING AIRSPACE DATA...</p>
        </main>
      </div>
    );
  }

  // Process Departures
  const departures = schedule
    .filter(e => e.type === "departure")
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  // Process Arrivals
  // Include both scheduled arrivals and Aircraft that are in-transit
  const arrivals = schedule
    .filter(e => e.type === "arrival")
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const inTransitAircraft = aircraft.filter(a => a.status === "in-transit" && a.targetBaseId);

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title="Central Command" subtitle="Air Traffic" />
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-mono font-bold tracking-tight text-foreground uppercase flex items-center gap-3">
              <Activity className="h-8 w-8 text-primary" /> 
              Airspace Control
            </h1>
            <p className="font-mono text-sm text-muted-foreground mt-1 tracking-widest">NATIONAL FLIGHT INFORMATION DISPLAY SYSTEM</p>
          </div>
          <div className="flex items-center gap-2 bg-card/50 px-4 py-2 rounded-lg border border-border/50">
             <Clock className="h-4 w-4 text-tactical-blue" />
             <span className="font-mono text-sm font-bold text-foreground">
               {new Date().toLocaleTimeString([], { hour12: false })} LOC
             </span>
          </div>
        </div>

        {/* FIDS Boards */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          
          {/* DEPARTURES BOARD */}
          <div className="flex flex-col border border-border/50 rounded-xl overflow-hidden bg-card/20 shadow-lg relative">
             <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-tactical-amber to-transparent opacity-50"></div>
             <div className="bg-card/80 border-b border-border/50 p-4 backdrop-blur-md flex items-center justify-between">
                <h2 className="font-mono text-xl font-bold text-tactical-amber flex items-center gap-2 tracking-widest">
                  <PlaneTakeoff className="h-6 w-6" /> DEPARTURES
                </h2>
                <span className="font-mono text-xs text-muted-foreground">{departures.length} PLANNED</span>
             </div>
             
             <div className="flex-1 overflow-x-auto">
               <table className="w-full text-left border-collapse">
                 <thead>
                   <tr className="border-b border-border/30 bg-card/40">
                     <th className="p-3 font-mono text-[10px] uppercase text-muted-foreground font-semibold">Time</th>
                     <th className="p-3 font-mono text-[10px] uppercase text-muted-foreground font-semibold">Origin</th>
                     <th className="p-3 font-mono text-[10px] uppercase text-muted-foreground font-semibold">Flight</th>
                     <th className="p-3 font-mono text-[10px] uppercase text-muted-foreground font-semibold">Location</th>
                     <th className="p-3 font-mono text-[10px] uppercase text-muted-foreground font-semibold">Status</th>
                   </tr>
                 </thead>
                 <tbody className="font-mono text-sm divide-y divide-border/10">
                   {departures.length === 0 ? (
                     <tr><td colSpan={5} className="p-8 text-center text-muted-foreground text-xs tracking-widest">NO DEPARTURES SCHEDULED</td></tr>
                   ) : (
                     departures.map((dep, idx) => (
                       <tr key={`dep-${dep.id}`} className={cn("hover:bg-card/40 transition-colors", idx % 2 === 0 ? "bg-card/10" : "bg-transparent")}>
                         <td className="p-3 text-tactical-amber font-bold">{new Date(dep.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}</td>
                         <td className="p-3 text-foreground font-medium truncate max-w-[150px]">{getBaseName(dep.baseId).toUpperCase()}</td>
                         <td className="p-3 text-muted-foreground">
                            {dep.flightNumber ? (
                              <span className="flex items-center gap-1"><Hash className="h-3 w-3" /> {dep.flightNumber}</span>
                            ) : dep.aircraftId ? (
                              <span className="text-muted-foreground/50">{dep.aircraftId.toUpperCase()}</span>
                            ) : "N/A"}
                         </td>
                         <td className="p-3">
                            {dep.location ? (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold bg-tactical-amber/10 text-tactical-amber border border-tactical-amber/20">
                                {dep.location}
                              </span>
                            ) : "-"}
                         </td>
                         <td className="p-3">
                            <span className="text-tactical-green text-xs tracking-wider">ON TIME</span>
                         </td>
                       </tr>
                     ))
                   )}
                 </tbody>
               </table>
             </div>
          </div>

          {/* ARRIVALS BOARD */}
          <div className="flex flex-col border border-border/50 rounded-xl overflow-hidden bg-card/20 shadow-lg relative">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-tactical-green to-transparent opacity-50"></div>
             <div className="bg-card/80 border-b border-border/50 p-4 backdrop-blur-md flex items-center justify-between">
                <h2 className="font-mono text-xl font-bold text-tactical-green flex items-center gap-2 tracking-widest">
                  <PlaneLanding className="h-6 w-6" /> ARRIVALS
                </h2>
                <div className="flex gap-4">
                  <span className="font-mono text-xs text-tactical-blue flex items-center gap-1"><PlaneTakeoff className="h-3 w-3"/> {inTransitAircraft.length} EN ROUTE</span>
                  <span className="font-mono text-xs text-muted-foreground">{arrivals.length} PLANNED</span>
                </div>
             </div>
             
             <div className="flex-1 overflow-x-auto">
               <table className="w-full text-left border-collapse">
                 <thead>
                   <tr className="border-b border-border/30 bg-card/40">
                     <th className="p-3 font-mono text-[10px] uppercase text-muted-foreground font-semibold">ETA</th>
                     <th className="p-3 font-mono text-[10px] uppercase text-muted-foreground font-semibold">Destination</th>
                     <th className="p-3 font-mono text-[10px] uppercase text-muted-foreground font-semibold">Flight</th>
                     <th className="p-3 font-mono text-[10px] uppercase text-muted-foreground font-semibold">Location</th>
                     <th className="p-3 font-mono text-[10px] uppercase text-muted-foreground font-semibold">Status</th>
                   </tr>
                 </thead>
                 <tbody className="font-mono text-sm divide-y divide-border/10">
                    {/* Active In-Transit Aircraft */}
                    {inTransitAircraft.map((ac, idx) => (
                       <tr key={`transit-${ac.id}`} className="bg-tactical-green/5 hover:bg-tactical-green/10 transition-colors">
                         <td className="p-3 text-tactical-green font-bold flex items-center gap-2">
                           <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tactical-green opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-tactical-green"></span>
                           </span>
                           IN_PROG
                         </td>
                         <td className="p-3 text-foreground font-medium truncate max-w-[150px]">{getBaseName(ac.targetBaseId!).toUpperCase()}</td>
                         <td className="p-3 text-muted-foreground">
                            <span className="flex items-center gap-1"><Hash className="h-3 w-3" /> {ac.designation || ac.id.toUpperCase()}</span>
                         </td>
                         <td className="p-3 text-muted-foreground/50">-</td>
                         <td className="p-3">
                            <span className="text-tactical-blue text-[10px] tracking-wider border border-tactical-blue/30 bg-tactical-blue/10 px-2 py-0.5 rounded-full inline-block animate-pulse">
                              IN AIR
                            </span>
                         </td>
                       </tr>
                    ))}

                    {/* Scheduled Arrivals */}
                    {arrivals.length === 0 && inTransitAircraft.length === 0 ? (
                      <tr><td colSpan={5} className="p-8 text-center text-muted-foreground text-xs tracking-widest">NO INBOUND FLIGHTS</td></tr>
                    ) : (
                      arrivals.map((arr, idx) => (
                        <tr key={`arr-${arr.id}`} className={cn("hover:bg-card/40 transition-colors", idx % 2 === 0 ? "bg-card/10" : "bg-transparent")}>
                          <td className="p-3 text-tactical-green font-bold">{new Date(arr.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}</td>
                          <td className="p-3 text-foreground font-medium truncate max-w-[150px]">{getBaseName(arr.baseId).toUpperCase()}</td>
                          <td className="p-3 text-muted-foreground">
                             {arr.flightNumber ? (
                               <span className="flex items-center gap-1"><Hash className="h-3 w-3" /> {arr.flightNumber}</span>
                             ) : arr.aircraftId ? (
                               <span className="text-muted-foreground/50">{arr.aircraftId.toUpperCase()}</span>
                             ) : "N/A"}
                          </td>
                          <td className="p-3">
                             {arr.location ? (
                               <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold bg-tactical-green/10 text-tactical-green border border-tactical-green/20">
                                 {arr.location}
                               </span>
                             ) : "-"}
                          </td>
                          <td className="p-3">
                             <span className="text-tactical-green text-xs tracking-wider opacity-70">EXPECTED</span>
                          </td>
                        </tr>
                      ))
                    )}
                 </tbody>
               </table>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}
