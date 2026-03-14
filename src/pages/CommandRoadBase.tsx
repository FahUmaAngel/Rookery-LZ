import { useState, useEffect, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { SwedenMap } from "@/components/SwedenMap";
import { type Airbase } from "@/data/mockData";
import { StatusBadge } from "@/components/StatusBadge";
import { MapPin, Calendar, Truck, Sparkles, Send, ShieldAlert, Target, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { aiCommandService } from "@/lib/ai";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSimRefresh } from "@/hooks/use-sim-refresh";


interface SuitabilityFactor {
  name: string;
  score: number;
  detail: string;
}

interface SuitabilityReport {
  overallScore: number;
  verdict: "SUITABLE" | "MARGINAL" | "UNSUITABLE";
  factors: SuitabilityFactor[];
  recommendation: string;
}

export default function CommandRoadBase() {
  const [selected, setSelected] = useState<Airbase | null>(null);
  const [airbasesData, setAirbasesData] = useState<Airbase[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog States
  const [activeModal, setActiveModal] = useState<"relocate" | "assign" | "schedule" | "create" | null>(null);

  // Form States
  const [formData, setFormData] = useState<Partial<Airbase>>({});
  
  // UX Enhancements States
  const { toast } = useToast();
  const [previewCoords, setPreviewCoords] = useState<{x: number, y: number} | null>(null);

  // AI States
  const [isAILoading, setIsAILoading] = useState(false);
  const [aiReasoning, setAiReasoning] = useState<string | null>(null);
  
  // Chat States
  const [chatInput, setChatInput] = useState("");
  const [chatResponse, setChatResponse] = useState<string | null>(null);

  // Suitability Assessment State
  const [suitability, setSuitability] = useState<SuitabilityReport | null>(null);
  const [isSuitabilityLoading, setIsSuitabilityLoading] = useState(false);

  const refetchData = useCallback(() => {
    api.getAirbases().then(data => {
      // Sanitize: filter out any corrupt entries that are missing required fields
      const safe = (data as Airbase[]).filter(
        (b) => b && b.id && b.name && b.coordinates && typeof b.coordinates.x === 'number'
      );
      // If sanitization removed anything, update localStorage too
      if (safe.length !== (data as Airbase[]).length) {
        localStorage.setItem('saab_airbases_data', JSON.stringify(safe));
      }
      setAirbasesData(safe);
      setLoading(false);
    });
  }, []);

  useEffect(() => { refetchData(); }, [refetchData]);
  useSimRefresh(refetchData);

  const roadBases = airbasesData.filter((b) => b.level === "reservbas");

  const handleOpenModal = (modalType: "relocate" | "assign" | "schedule", base: Airbase) => {
    setSelected(base);
    setFormData(base);
    setActiveModal(modalType);
    setAiReasoning(null);
    setPreviewCoords(null);
    setSuitability(null);
  };

  const handleActionSubmit = async () => {
    if (!selected) return;
    try {
      const updatedBase = await api.updateAirbase(selected.id, formData);
      setAirbasesData((prev) =>
        prev.map((b) => (b.id === selected.id ? { ...b, ...(updatedBase as Partial<Airbase>) } : b))
      );
      toast({
        title: "✅ Protocol Executed",
        description: `Configuration updated for ${selected.name}`,
      });
      setSelected(null);
      setActiveModal(null);
      setPreviewCoords(null);
    } catch (error) {
      console.error("Failed to update airbase:", error);
    }
  };

  const handleCreateSubmit = async () => {
    try {
      const newBase = await api.createAirbase({
        ...formData,
        name: formData.name || "UNNAMED-BASE",
        level: "reservbas" as const,
        status: "operational" as const,    // Must be valid BaseStatus
        aircraftCount: formData.aircraftCount || 0,
        maintenanceCount: 0,               // Required field
        personnelCount: formData.personnelCount || 0,
        fuelLevel: formData.fuelLevel || 100,
        location: formData.location || "Unknown Coordinates",
        coordinates: previewCoords || { x: 200, y: 300 },
        runwayStatus: "open" as const,     // Required field
        incomingAircraft: 0,              // Required field
        outgoingAircraft: 0,              // Required field
      });
      setAirbasesData((prev) => [...prev, newBase as Airbase]);
      toast({
        title: "✅ Base Activated",
        description: `${(newBase as Airbase).name} is now operational on the network.`,
      });
      setActiveModal(null);
      setFormData({});
      setAiReasoning(null);
      setPreviewCoords(null);
    } catch (error) {
      console.error("Failed to create airbase:", error);
    }
  };

  // AI Handlers
  const handleAILocation = async () => {
    setIsAILoading(true);
    try {
      const res = await aiCommandService.suggestRelocation(formData.name || selected?.name || "Unknown", airbasesData.map(b => b.location));
      setFormData(prev => ({ ...prev, location: res.location }));
      
      // Plot the generated X, Y Coordinates back on the map
      if(res.x && res.y) {
         setPreviewCoords({ x: res.x, y: res.y });
         // Automatically sync coords to form data if the user submits without clicking a new one
         setFormData(prev => ({ ...prev, coordinates: { x: res.x, y: res.y } }));
      }
      
      setAiReasoning(res.reason);

      // Auto-trigger site suitability assessment on the suggested location
      if (res.x && res.y) {
        handleAssessSite(res.location || `GRID-${res.x}-${res.y}`, { x: res.x, y: res.y });
      }
    } catch(e) {
      console.error(e);
      toast({ title: "❌ AI Link Failed", description: "Standard tactical logic offline.", variant: "destructive" });
    }
    setIsAILoading(false);
  };

  const handleAssessSite = async (locName?: string, coords?: { x: number; y: number }) => {
    const targetCoords = coords || previewCoords || formData.coordinates;
    const targetName = locName || formData.location || "Unknown Location";
    if (!targetCoords) {
      toast({ title: "⚠️ No Coordinates", description: "Click on the map or use AUTO-SUGGEST to set a location first.", variant: "destructive" });
      return;
    }
    setIsSuitabilityLoading(true);
    setSuitability(null);
    try {
      const res = await aiCommandService.assessSiteSuitability(targetName, targetCoords, airbasesData);
      setSuitability(res as SuitabilityReport);
    } catch (e) {
      console.error(e);
      toast({ title: "❌ Assessment Failed", description: "Site suitability analysis unavailable.", variant: "destructive" });
    }
    setIsSuitabilityLoading(false);
  };

  const handleAIResources = async () => {
    setIsAILoading(true);
    try {
      const res = await aiCommandService.suggestResources(selected?.name || "Unknown Base", formData);
      setFormData(prev => ({ 
        ...prev, 
        aircraftCount: res.aircraftCount, 
        personnelCount: res.personnelCount,
        fuelLevel: res.fuelLevel 
      }));
      setAiReasoning(res.reason);
    } catch(e) {
      console.error(e);
    }
    setIsAILoading(false);
  };

  const handleAISchedule = async () => {
    setIsAILoading(true);
    try {
      const res = await aiCommandService.evaluateSchedule(selected?.name || "Unknown Base");
      // Format to datetime-local expected string
      const dateString = new Date(res.scheduleStart).toISOString().slice(0, 16);
      setFormData(prev => ({ ...prev, scheduleInfo: dateString }));
      setAiReasoning(res.reason);
    } catch(e) {
      console.error(e);
    }
    setIsAILoading(false);
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    setIsAILoading(true);
    setChatResponse(null);
    try {
      const res = await aiCommandService.processNaturalLanguageCommand(chatInput, airbasesData);
      setChatResponse(res.chatResponse);
      
      const targetBase = airbasesData.find(b => b.id === res.targetBaseId);
      
      if (res.intent !== "unknown" && res.intent !== "create" && targetBase) {
         setSelected(targetBase);
         setFormData({...targetBase, ...res.parameters});
         setActiveModal(res.intent as any);
      } else if (res.intent === "create") {
         setFormData({...res.parameters});
         setActiveModal("create");
      }
      setChatInput("");
    } catch(e) {
      console.error(e);
      setChatResponse("System error connecting to AI.");
    }
    setIsAILoading(false);
  };

  const handleMapClick = (x: number, y: number) => {
    if (activeModal === "relocate" || activeModal === "create") {
      setPreviewCoords({ x, y });
      setFormData(prev => ({ 
        ...prev, 
        location: `GRID-${x}-${y}`,
        coordinates: { x, y }
      }));
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid relative">
      <Navbar title="Central Command" subtitle="Road Base Planner" />
      <div className="flex flex-1 overflow-hidden">
        <div className="w-1/2 border-r border-border p-2">
          <SwedenMap 
            selectedBaseId={selected?.id} 
            onBaseSelect={setSelected} 
            airbases={airbasesData} 
            onMapClick={(activeModal === "relocate" || activeModal === "create") ? handleMapClick : undefined}
            previewCoordinates={previewCoords}
          />
        </div>
        <div className="w-1/2 overflow-y-auto p-6">
          <h2 className="font-mono text-lg font-bold tracking-wider text-foreground mb-4">VÄSBASER — ROAD BASES</h2>
          <p className="font-mono text-xs text-muted-foreground mb-6">
            Mobile airbase units that utilize road segments for dispersed operations. Select a base on the map or manage below.
          </p>

          <div className="space-y-4">
            {roadBases.map((base) => (
              <div
                key={base.id}
                className={`rounded-lg border p-4 transition-all cursor-pointer ${selected?.id === base.id ? "border-accent/60 glow-amber bg-card" : "border-border bg-card hover:border-accent/30"
                  }`}
                onClick={() => setSelected(base)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-mono text-sm font-bold text-foreground">{base.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin className="h-3 w-3 text-muted-foreground" />
                      <span className="font-mono text-[10px] text-muted-foreground">{base.location}</span>
                    </div>
                  </div>
                  <StatusBadge status={base.status} />
                </div>

                <div className="grid grid-cols-4 gap-2 mb-3">
                  <div className="text-center p-2 rounded bg-secondary">
                    <div className="font-mono text-lg font-bold text-foreground">{base.aircraftCount}</div>
                    <div className="font-mono text-[8px] text-muted-foreground tracking-widest">AIRCRAFT</div>
                  </div>
                  <div className="text-center p-2 rounded bg-secondary">
                    <div className="font-mono text-lg font-bold text-foreground">
                      {base.personnelCount}<span className="text-[10px] text-muted-foreground">/{base.personnelCapacity || 80}</span>
                    </div>
                    <div className="font-mono text-[8px] text-muted-foreground tracking-widest">PERSONNEL</div>
                  </div>
                  <div className="text-center p-2 rounded bg-secondary">
                    <div className="font-mono text-lg font-bold text-amber-400">{base.deployedPersonnel || 0}</div>
                    <div className="font-mono text-[8px] text-muted-foreground tracking-widest">DEPLOYED</div>
                  </div>
                  <div className="text-center p-2 rounded bg-secondary">
                    <div className="font-mono text-lg font-bold text-foreground">{base.fuelLevel}%</div>
                    <div className="font-mono text-[8px] text-muted-foreground tracking-widest">FUEL</div>
                  </div>
                </div>

                {/* Crew Allocation Bar */}
                {base.personnelCount > 0 && (() => {
                  const cap = base.personnelCapacity || 80;
                  const fixedOps = (base.baseCommand || 0) + (base.logistics || 0) + (base.securityQrf || 0);
                  const lc = base.lineDept || 0;
                  const mc = base.maintDept || 0;
                  const sc = base.specDept || 0;
                  return (
                    <div className="mb-3">
                      <div className="h-1.5 rounded-full bg-secondary overflow-hidden flex">
                        {fixedOps > 0 && <div className="h-full bg-slate-500/50" style={{ width: `${(fixedOps/cap)*100}%` }} />}
                        {lc > 0 && <div className="h-full bg-blue-500/70" style={{ width: `${(lc/cap)*100}%` }} />}
                        {mc > 0 && <div className="h-full bg-amber-500/70" style={{ width: `${(mc/cap)*100}%` }} />}
                        {sc > 0 && <div className="h-full bg-red-500/70" style={{ width: `${(sc/cap)*100}%` }} />}
                      </div>
                      <div className="flex gap-2 mt-1 flex-wrap">
                        {fixedOps > 0 && <span className="font-mono text-[7px] text-slate-400">● {fixedOps} OPS</span>}
                        {lc > 0 && <span className="font-mono text-[7px] text-blue-400">● {lc} LINE</span>}
                        {mc > 0 && <span className="font-mono text-[7px] text-amber-400">● {mc} MAINT</span>}
                        {sc > 0 && <span className="font-mono text-[7px] text-red-400">● {sc} SPEC</span>}
                      </div>
                    </div>
                  );
                })()}

                <div className="flex gap-2">
                  <button 
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-accent/30 bg-accent/10 font-mono text-[10px] text-accent tracking-wider hover:bg-accent/20 transition-colors"
                    onClick={(e) => { e.stopPropagation(); handleOpenModal("relocate", base); }}
                  >
                    <MapPin className="h-3 w-3" /> RELOCATE
                  </button>
                  <button 
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-border bg-secondary font-mono text-[10px] text-muted-foreground tracking-wider hover:text-foreground transition-colors"
                    onClick={(e) => { e.stopPropagation(); handleOpenModal("assign", base); }}
                  >
                    <Truck className="h-3 w-3" /> ASSIGN RESOURCES
                  </button>
                  <button 
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-border bg-secondary font-mono text-[10px] text-muted-foreground tracking-wider hover:text-foreground transition-colors"
                    onClick={(e) => { e.stopPropagation(); handleOpenModal("schedule", base); }}
                  >
                    <Calendar className="h-3 w-3" /> SCHEDULE
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button 
            className="mt-4 w-full py-3 rounded-lg border border-dashed border-accent/30 font-mono text-xs text-accent tracking-wider hover:bg-accent/10 transition-colors"
            onClick={() => { setFormData({}); setActiveModal("create"); setAiReasoning(null); setSuitability(null); }}
          >
            + ACTIVATE NEW ROAD BASE
          </button>
          
          {/* Tactical AI NLP Interface */}
          <div className="mt-8 border border-border bg-card rounded-lg p-4 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-2 opacity-10">
               <ShieldAlert className="h-24 w-24" />
             </div>
             <h3 className="font-mono text-sm font-bold text-foreground mb-1 flex items-center gap-2">
               <Sparkles className="h-4 w-4 text-accent" /> TACTICAL ASSISTANT
             </h3>
             <p className="font-mono text-[10px] text-muted-foreground mb-4">Command road bases using natural intelligence.</p>
             
             {chatResponse && (
               <div className="mb-4 p-3 rounded bg-secondary border-l-2 border-accent text-xs font-mono text-foreground">
                 {chatResponse}
               </div>
             )}
             
             <form onSubmit={handleChatSubmit} className="flex gap-2 relative z-10">
                <Input 
                  className="bg-background border-border font-mono text-sm" 
                  placeholder="e.g. Relocate ALPHA-1 to safe coordinates"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={isAILoading}
                />
                <Button type="submit" disabled={isAILoading || !chatInput.trim()} className="bg-accent text-accent-foreground">
                  {isAILoading ? '...' : <Send className="h-4 w-4" />}
                </Button>
             </form>
          </div>
        </div>
      </div>

      {/* Modals */}
      <Dialog open={activeModal !== null} onOpenChange={(open) => !open && setActiveModal(null)}>
        <DialogContent className="sm:max-w-[520px] bg-card border-border max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-mono text-xl tracking-wider uppercase">
              {activeModal === "relocate" && "Relocate Road Base"}
              {activeModal === "assign" && "Assign Resources"}
              {activeModal === "schedule" && "Schedule Operations"}
              {activeModal === "create" && "Activate New Road Base"}
            </DialogTitle>
            <DialogDescription className="font-mono text-xs text-muted-foreground">
              {activeModal === "create" ? "Enter details to establish a new dispersed operating location. Click on the map to set coordinates." : `Updating configuration for ${selected?.name || 'unit'}. Click the map to plot a relocation point.`}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4 pt-6">
            {(activeModal === "relocate" || activeModal === "create") && (
              <>
                {activeModal === "create" && (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="name" className="text-xs font-mono uppercase text-muted-foreground">Base Name / Callsign</Label>
                    <Input
                      id="name"
                      className="bg-secondary/50 border-border font-mono text-sm"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. ALPHA-1"
                    />
                  </div>
                )}
                <div className="flex flex-col gap-2 relative">
                  <div className="flex justify-between items-center mb-1">
                    <Label htmlFor="location" className="text-xs font-mono uppercase text-muted-foreground">New Coordinates / Location</Label>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={handleAILocation} disabled={isAILoading} className="h-6 text-[10px] text-accent flex items-center gap-1.5 font-mono px-2 py-0 border border-accent/30 bg-accent/5 hover:bg-accent/20">
                        <Sparkles className="h-3 w-3" /> {isAILoading ? 'ANALYZING...' : 'AUTO-SUGGEST'}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleAssessSite()} disabled={isSuitabilityLoading || isAILoading} className="h-6 text-[10px] text-green-400 flex items-center gap-1.5 font-mono px-2 py-0 border border-green-500/30 bg-green-500/5 hover:bg-green-500/20">
                        <Target className="h-3 w-3" /> {isSuitabilityLoading ? 'ASSESSING...' : 'ASSESS SITE'}
                      </Button>
                    </div>
                  </div>
                  <Input
                    id="location"
                    className="bg-secondary/50 border-border font-mono text-sm"
                    value={formData.location || ''}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="59°19'46N 18°04'07E"
                  />

                  {/* Site Suitability Report Card */}
                  {(suitability || isSuitabilityLoading) && (
                    <div className="mt-3 rounded-lg border border-border bg-secondary/30 p-3">
                      {isSuitabilityLoading ? (
                        <div className="flex items-center gap-2 py-4 justify-center">
                          <div className="h-4 w-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                          <span className="font-mono text-[10px] text-muted-foreground tracking-widest animate-pulse">RUNNING SITE ASSESSMENT...</span>
                        </div>
                      ) : suitability && (
                        <>
                          {/* Header: Score + Verdict */}
                          <div className="flex items-center gap-3 mb-3">
                            <div className="relative h-14 w-14 flex-shrink-0">
                              <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                                <circle cx="28" cy="28" r="24" fill="none" stroke="currentColor" strokeWidth="4" className="text-secondary" />
                                <circle cx="28" cy="28" r="24" fill="none" strokeWidth="4" strokeDasharray={`${(suitability.overallScore / 100) * 150.8} 150.8`} strokeLinecap="round" className={suitability.overallScore >= 70 ? 'text-green-400' : suitability.overallScore >= 40 ? 'text-amber-400' : 'text-red-400'} />
                              </svg>
                              <span className={`absolute inset-0 flex items-center justify-center font-mono text-sm font-bold ${suitability.overallScore >= 70 ? 'text-green-400' : suitability.overallScore >= 40 ? 'text-amber-400' : 'text-red-400'}`}>{suitability.overallScore}</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 mb-0.5">
                                {suitability.verdict === 'SUITABLE' && <CheckCircle className="h-3.5 w-3.5 text-green-400" />}
                                {suitability.verdict === 'MARGINAL' && <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />}
                                {suitability.verdict === 'UNSUITABLE' && <XCircle className="h-3.5 w-3.5 text-red-400" />}
                                <span className={`font-mono text-xs font-bold tracking-widest ${suitability.verdict === 'SUITABLE' ? 'text-green-400' : suitability.verdict === 'MARGINAL' ? 'text-amber-400' : 'text-red-400'}`}>{suitability.verdict}</span>
                              </div>
                              <p className="font-mono text-[10px] text-muted-foreground">Site Suitability Assessment</p>
                            </div>
                          </div>

                          {/* Factor Rows */}
                          <div className="space-y-2">
                            {suitability.factors.map((f, i) => (
                              <div key={i}>
                                <div className="flex items-center justify-between mb-0.5">
                                  <span className="font-mono text-[9px] text-muted-foreground tracking-wider uppercase">{f.name}</span>
                                  <span className={`font-mono text-[10px] font-bold ${f.score >= 70 ? 'text-green-400' : f.score >= 40 ? 'text-amber-400' : 'text-red-400'}`}>{f.score}</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                                  <div className={`h-full rounded-full transition-all duration-500 ${f.score >= 70 ? 'bg-green-400/80' : f.score >= 40 ? 'bg-amber-400/80' : 'bg-red-400/80'}`} style={{ width: `${f.score}%` }} />
                                </div>
                                <p className="font-mono text-[9px] text-muted-foreground/70 mt-0.5 leading-tight">{f.detail}</p>
                              </div>
                            ))}
                          </div>

                          {/* Recommendation */}
                          <div className="mt-3 pt-2 border-t border-border/50">
                            <p className="font-mono text-[10px] text-foreground/80 leading-snug">
                              <span className="font-bold text-accent">REC: </span>{suitability.recommendation}
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}

            {(activeModal === "assign" || activeModal === "create") && (
              <div className="flex flex-col gap-3">
                <div className="flex justify-end mb-1">
                    <Button variant="ghost" size="sm" onClick={handleAIResources} disabled={isAILoading} className="h-6 text-[10px] text-accent flex items-center gap-1.5 font-mono px-2 py-0 border border-accent/30 bg-accent/5 hover:bg-accent/20">
                      <Sparkles className="h-3 w-3" /> {isAILoading ? 'OPTIMIZING...' : 'AI OPTIMIZE'}
                    </Button>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="aircraftCount" className="text-xs font-mono uppercase text-muted-foreground">Aircraft</Label>
                    <Input
                      id="aircraftCount"
                      type="number"
                      className="bg-secondary/50 border-border font-mono text-sm"
                      value={formData.aircraftCount || 0}
                      onChange={(e) => setFormData({ ...formData, aircraftCount: Number(e.target.value) })}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="personnelCount" className="text-xs font-mono uppercase text-muted-foreground">Personnel</Label>
                    <Input
                      id="personnelCount"
                      type="number"
                      className="bg-secondary/50 border-border font-mono text-sm"
                      value={formData.personnelCount || 0}
                      onChange={(e) => setFormData({ ...formData, personnelCount: Number(e.target.value) })}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="fuelLevel" className="text-xs font-mono uppercase text-muted-foreground">Fuel (%)</Label>
                    <Input
                      id="fuelLevel"
                      type="number"
                      max={100}
                      min={0}
                      className="bg-secondary/50 border-border font-mono text-sm"
                      value={formData.fuelLevel || 0}
                      onChange={(e) => setFormData({ ...formData, fuelLevel: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeModal === "schedule" && (
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center mb-1">
                  <Label htmlFor="scheduleInfo" className="text-xs font-mono uppercase text-muted-foreground">Operational Window</Label>
                  <Button variant="ghost" size="sm" onClick={handleAISchedule} disabled={isAILoading} className="h-6 text-[10px] text-accent flex items-center gap-1.5 font-mono px-2 py-0 border border-accent/30 bg-accent/5 hover:bg-accent/20">
                    <Sparkles className="h-3 w-3" /> {isAILoading ? 'COMPUTING...' : 'PREDICT SAFE WINDOW'}
                  </Button>
                </div>
                <Input
                  id="scheduleInfo"
                  type="datetime-local"
                  className="bg-secondary/50 border-border font-mono text-sm"
                  /* Formdata value bound for visual effect */
                  value={(formData as any).scheduleInfo || ''}
                  onChange={(e) => setFormData({ ...formData, scheduleInfo: e.target.value } as any)} 
                />
              </div>
            )}
            
            {aiReasoning && (
              <div className="mt-2 p-3 rounded border border-accent/30 bg-accent/5">
                <p className="font-mono text-xs text-accent">
                  <span className="font-bold flex items-center gap-1 mb-1"><Sparkles className="h-3 w-3" /> Tactical AI Logic:</span>
                  {aiReasoning}
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button
              variant="outline"
              className="font-mono text-xs uppercase"
              onClick={() => setActiveModal(null)}
            >
              Cancel
            </Button>
            <Button
              className="font-mono text-xs uppercase bg-accent text-accent-foreground hover:bg-accent/90"
              onClick={activeModal === "create" ? handleCreateSubmit : handleActionSubmit}
            >
              Confirm / Execute
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Toaster />
    </div>
  );
}
