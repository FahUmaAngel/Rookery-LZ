import { useState, useEffect, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { aiCommandService } from "@/lib/ai";
import { api } from "@/lib/api";
import { 
  mockAuditLog,
  type CyberThreat, type ThreatSeverity, type ThreatStatus,
  CYBER_THREAT_SEVERITY_COLOR
} from "@/data/cyberData";
import { Shield, ShieldAlert, Wifi, Bug, Zap, Mail, Activity, Sparkles, AlertTriangle, CheckCircle, Eye } from "lucide-react";



const SEVERITY_LABEL: Record<ThreatSeverity, string> = {
  low: "LOW",
  medium: "MEDIUM",
  high: "HIGH",
  critical: "CRITICAL",
};

const SEVERITY_BG: Record<ThreatSeverity, string> = {
  low: "bg-green-900/30 border-green-700/40 text-green-400",
  medium: "bg-amber-900/30 border-amber-700/40 text-amber-400",
  high: "bg-orange-900/30 border-orange-700/40 text-orange-400",
  critical: "bg-red-900/40 border-red-700/50 text-red-400",
};

const STATUS_LABEL: Record<ThreatStatus, { label: string; color: string }> = {
  active: { label: "● ACTIVE", color: "text-red-400 animate-pulse" },
  investigating: { label: "◐ INVESTIGATING", color: "text-amber-400" },
  mitigated: { label: "✓ MITIGATED", color: "text-green-400" },
};

const THREAT_ICON: Record<string, any> = {
  intrusion: ShieldAlert,
  ddos: Zap,
  phishing: Mail,
  malware: Bug,
  reconnaissance: Eye,
  jamming: Wifi,
};

function ThreatRow({ threat, onAnalyze }: { threat: CyberThreat; onAnalyze: (t: CyberThreat) => void }) {
  const Icon = THREAT_ICON[threat.type] || ShieldAlert;
  const status = STATUS_LABEL[threat.status];
  return (
    <div className={`border rounded-lg p-4 mb-3 ${SEVERITY_BG[threat.severity]} cursor-pointer hover:brightness-110 transition-all`} onClick={() => onAnalyze(threat)}>
      <div className="flex items-start gap-3">
        <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-mono text-xs font-bold tracking-wider uppercase">{threat.title}</span>
            <div className="flex items-center gap-2">
              <span className={`font-mono text-[10px] tracking-widest ${status.color}`}>{status.label}</span>
              <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border font-bold tracking-widest ${SEVERITY_BG[threat.severity]}`}>
                {SEVERITY_LABEL[threat.severity]}
              </span>
            </div>
          </div>
          <p className="font-mono text-[11px] text-muted-foreground mt-1 line-clamp-2">{threat.description}</p>
          <div className="flex items-center gap-4 mt-2 font-mono text-[10px] text-muted-foreground">
            <span>SRC: {threat.sourceIP}</span>
            <span>TARGET: {threat.targetSystem}</span>
            <span className="ml-auto">{new Date(threat.detectedAt).toLocaleTimeString("sv-SE")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CommandCyber() {
  const [threats, setThreats] = useState<CyberThreat[]>([]);
  const [selectedThreat, setSelectedThreat] = useState<CyberThreat | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [filter, setFilter] = useState<ThreatSeverity | "all">("all");

  const fetchThreats = useCallback(async () => {
    try {
      const data = await api.getCyberThreats();
      setThreats(data);
    } catch (error) {
      console.error("Failed to fetch cyber threats:", error);
    }
  }, []);

  useEffect(() => {
    fetchThreats();
    const interval = setInterval(fetchThreats, 10000);
    return () => clearInterval(interval);
  }, [fetchThreats]);

  const critical = threats.filter(t => t.severity === "critical" && t.status === "active").length;
  const high = threats.filter(t => t.severity === "high" && t.status === "active").length;
  const active = threats.filter(t => t.status === "active").length;
  const mitigated = threats.filter(t => t.status === "mitigated").length;

  const overallLevel = critical > 0 ? "CRITICAL" : high > 0 ? "ELEVATED" : active > 0 ? "GUARDED" : "SECURE";
  const overallColor = critical > 0 ? "text-red-400" : high > 0 ? "text-orange-400" : active > 0 ? "text-amber-400" : "text-green-400";

  const handleAnalyze = async (threat: CyberThreat) => {
    setSelectedThreat(threat);
    setAiAnalysis(null);
    setIsAnalyzing(true);
    try {
      const res = await aiCommandService.analyzeCyberThreat(threat);
      setAiAnalysis(res);
    } catch (e) {
      setAiAnalysis({ error: "AI analysis link failure. CERT-SE offline." });
    }
    setIsAnalyzing(false);
  };

  const handleMitigate = (id: string) => {
    setThreats(prev => prev.map(t => t.id === id ? { ...t, status: "mitigated" } : t));
    if (selectedThreat?.id === id) setSelectedThreat(prev => prev ? { ...prev, status: "mitigated" } : null);
  };

  const filtered = filter === "all" ? threats : threats.filter(t => t.severity === filter);

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title="Central Command" subtitle="Cyber Defense Operations" />

      {/* CYBER STATUS BAR */}
      <div className="border-b border-border bg-card/50 px-6 py-2 flex items-center gap-6 font-mono text-[10px] tracking-widest">
        <span className="flex items-center gap-1.5">
          <Activity className="h-3 w-3" />
          THREAT LEVEL: <span className={`font-bold ml-1 ${overallColor}`}>{overallLevel}</span>
        </span>
        <span className="text-red-400">■ {critical} CRITICAL</span>
        <span className="text-orange-400">■ {high} HIGH</span>
        <span className="text-muted-foreground">● {active} ACTIVE THREATS</span>
        <span className="text-green-400">✓ {mitigated} MITIGATED</span>
        <span className="ml-auto text-muted-foreground">{new Date().toLocaleString("sv-SE")} CET</span>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* LEFT PANEL — Threat List */}
        <div className="w-1/2 border-r border-border flex flex-col overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h2 className="font-mono text-sm font-bold tracking-widest uppercase text-foreground flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-red-400" />
              ACTIVE THREAT BOARD
            </h2>
            <div className="flex gap-1">
              {(["all", "critical", "high", "medium", "low"] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={`px-2 py-0.5 font-mono text-[10px] rounded border tracking-widest uppercase transition-all ${
                    filter === s
                      ? "bg-primary/20 border-primary/50 text-primary"
                      : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-center gap-3">
                <CheckCircle className="h-8 w-8 text-green-400" />
                <p className="font-mono text-xs text-muted-foreground tracking-wider">NO THREATS IN THIS CATEGORY</p>
              </div>
            ) : (
              filtered.map(t => (
                <ThreatRow key={t.id} threat={t} onAnalyze={handleAnalyze} />
              ))
            )}
          </div>
        </div>

        {/* RIGHT PANEL — AI Analysis Panel */}
        <div className="w-1/2 flex flex-col overflow-hidden">
          {!selectedThreat ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 p-8">
              <Shield className="h-16 w-16 text-muted-foreground/30" />
              <p className="font-mono text-sm text-muted-foreground tracking-wider">
                SELECT A THREAT TO ANALYZE
              </p>
              <p className="font-mono text-xs text-muted-foreground/50 max-w-xs">
                Click on any threat in the board to initiate AI-powered tactical assessment
              </p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-6">
              {/* Threat Header */}
              <div className={`border rounded-lg p-4 mb-4 ${SEVERITY_BG[selectedThreat.severity]}`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-mono text-sm font-bold tracking-wider uppercase">{selectedThreat.title}</h3>
                  <span className={`font-mono text-[10px] tracking-widest font-bold ${SEVERITY_BG[selectedThreat.severity]} px-2 py-0.5 rounded border`}>
                    {SEVERITY_LABEL[selectedThreat.severity]}
                  </span>
                </div>
                <p className="font-mono text-xs text-muted-foreground">{selectedThreat.description}</p>
                <div className="grid grid-cols-2 gap-2 mt-3 font-mono text-[10px] text-muted-foreground">
                  <span>TYPE: <span className="text-foreground uppercase">{selectedThreat.type}</span></span>
                  <span>STATUS: <span className={STATUS_LABEL[selectedThreat.status].color}>{STATUS_LABEL[selectedThreat.status].label}</span></span>
                  <span>SOURCE: <span className="text-foreground">{selectedThreat.sourceIP}</span></span>
                  <span>TARGET: <span className="text-foreground">{selectedThreat.targetSystem}</span></span>
                </div>
              </div>

              {/* AI Analysis */}
              <div className="border border-border rounded-lg overflow-hidden mb-4">
                <div className="flex items-center justify-between px-4 py-2 bg-card/80 border-b border-border">
                  <span className="font-mono text-xs font-bold tracking-wider flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    CERT-SE AI THREAT ANALYSIS
                  </span>
                  {!aiAnalysis && !isAnalyzing && (
                    <button
                      onClick={() => handleAnalyze(selectedThreat)}
                      className="px-3 py-1 font-mono text-[10px] uppercase tracking-wider bg-primary/20 text-primary border border-primary/30 rounded hover:bg-primary/30 transition-all"
                    >
                      ✦ ANALYZE
                    </button>
                  )}
                </div>

                <div className="p-4">
                  {isAnalyzing && (
                    <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground animate-pulse">
                      <Activity className="h-3.5 w-3.5" />
                      Querying AI threat intelligence database...
                    </div>
                  )}
                  {aiAnalysis?.error && (
                    <div className="font-mono text-xs text-red-400">{aiAnalysis.error}</div>
                  )}
                  {aiAnalysis && !aiAnalysis.error && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-card/50 rounded p-3 border border-border">
                          <div className="font-mono text-[10px] text-muted-foreground tracking-widest mb-1">THREAT ACTOR</div>
                          <div className="font-mono text-xs font-bold text-foreground">{aiAnalysis.threatActor}</div>
                          <div className="font-mono text-[10px] text-muted-foreground mt-1">
                            CONFIDENCE: <span className={aiAnalysis.confidence === "high" ? "text-green-400" : aiAnalysis.confidence === "medium" ? "text-amber-400" : "text-red-400"}>{aiAnalysis.confidence?.toUpperCase()}</span>
                          </div>
                        </div>
                        <div className="bg-card/50 rounded p-3 border border-border">
                          <div className="font-mono text-[10px] text-muted-foreground tracking-widest mb-1">ATTACK VECTOR</div>
                          <div className="font-mono text-[11px] text-foreground">{aiAnalysis.attackVector}</div>
                        </div>
                      </div>

                      <div className="bg-card/50 rounded p-3 border border-border">
                        <div className="font-mono text-[10px] text-muted-foreground tracking-widest mb-2">IMMEDIATE ACTIONS</div>
                        <ul className="space-y-1">
                          {(aiAnalysis.immediateActions || []).map((action: string, i: number) => (
                            <li key={i} className="font-mono text-[11px] text-foreground flex gap-2">
                              <span className="text-primary">[{i + 1}]</span> {action}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-card/50 rounded p-3 border border-border">
                        <div className="font-mono text-[10px] text-muted-foreground tracking-widest mb-1">PRIMARY COUNTERMEASURE</div>
                        <div className="font-mono text-xs text-green-400">{aiAnalysis.countermeasure}</div>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        <div className="bg-card/50 rounded p-3 border border-border">
                          <div className="font-mono text-[10px] text-muted-foreground tracking-widest mb-1">ESTIMATED IMPACT</div>
                          <div className="font-mono text-xs text-orange-400">{aiAnalysis.estimatedImpact}</div>
                        </div>
                        <div className="bg-card/50 rounded p-3 border border-border">
                          <div className="font-mono text-[10px] text-muted-foreground tracking-widest mb-1">INDICATORS OF COMPROMISE</div>
                          <div className="font-mono text-[11px] text-foreground">{aiAnalysis.iocSummary}</div>
                        </div>
                      </div>
                    </div>
                  )}
                  {!aiAnalysis && !isAnalyzing && (
                    <p className="font-mono text-xs text-muted-foreground text-center py-4">Press ANALYZE to start AI assessment</p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              {selectedThreat.status !== "mitigated" && (
                <div className="flex gap-3">
                  <button
                    onClick={() => handleMitigate(selectedThreat.id)}
                    className="flex-1 py-2 font-mono text-xs uppercase tracking-widest border border-green-700/50 text-green-400 bg-green-900/20 rounded hover:bg-green-900/40 transition-all"
                  >
                    ✓ MARK MITIGATED
                  </button>
                  <button
                    onClick={() => handleAnalyze(selectedThreat)}
                    className="flex-1 py-2 font-mono text-xs uppercase tracking-widest border border-primary/30 text-primary bg-primary/10 rounded hover:bg-primary/20 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    RE-ANALYZE
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
