export type ThreatSeverity = "low" | "medium" | "high" | "critical";
export type ThreatType = "intrusion" | "ddos" | "phishing" | "malware" | "reconnaissance" | "jamming";
export type ThreatStatus = "active" | "mitigated" | "investigating";
export type AuditAction = "relocate" | "create" | "assign" | "schedule" | "login" | "ai_query" | "alert_ack";

export interface CyberThreat {
  id: string;
  type: ThreatType;
  severity: ThreatSeverity;
  status: ThreatStatus;
  targetBaseId: string | null;
  targetSystem: string;
  sourceIP: string;
  detectedAt: string;
  title: string;
  description: string;
  aiRecommendation?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: AuditAction;
  target: string;
  detail: string;
  severity: "info" | "warning" | "critical";
}

export const CYBER_THREAT_SEVERITY_COLOR: Record<ThreatSeverity, string> = {
  low: "hsl(142 50% 42%)",
  medium: "hsl(45 92% 50%)",
  high: "hsl(25 95% 55%)",
  critical: "hsl(0 72% 50%)",
};

export const mockCyberThreats: CyberThreat[] = [
  {
    id: "ct-1",
    type: "reconnaissance",
    severity: "high",
    status: "active",
    targetBaseId: "hb-1",
    targetSystem: "Air Traffic Control Network",
    sourceIP: "185.220.101.47",
    detectedAt: new Date(Date.now() - 12 * 60000).toISOString(),
    title: "Network Reconnaissance Sweep",
    description: "Systematic port scanning detected from Tor exit node targeting ATC subnet. 342 probes in 10 minutes.",
  },
  {
    id: "ct-2",
    type: "intrusion",
    severity: "critical",
    status: "investigating",
    targetBaseId: "sb-1",
    targetSystem: "Base Communications Node",
    sourceIP: "45.142.212.100",
    detectedAt: new Date(Date.now() - 34 * 60000).toISOString(),
    title: "Unauthorized Access Attempt",
    description: "Brute-force login on defensive comms gateway detected. 2400 attempts/min. Account lockout triggered.",
  },
  {
    id: "ct-3",
    type: "malware",
    severity: "critical",
    status: "active",
    targetBaseId: "hb-2",
    targetSystem: "Logistics SCADA System",
    sourceIP: "Unknown - USB vector",
    detectedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    title: "ICS Malware Detected",
    description: "Industrial control signature matching INDUSTROYER variant detected in fuel management subsystem.",
  },
  {
    id: "ct-4",
    type: "jamming",
    severity: "high",
    status: "active",
    targetBaseId: null,
    targetSystem: "GPS Navigation — Norrbotten Sector",
    sourceIP: "RF Signal — NE Bearing 047°",
    detectedAt: new Date(Date.now() - 8 * 60000).toISOString(),
    title: "GPS Jamming Detected",
    description: "GPS signals blocked across 120km radius in Norrbotten. Aircraft navigational systems switching to INS fallback.",
  },
  {
    id: "ct-5",
    type: "phishing",
    severity: "medium",
    status: "mitigated",
    targetBaseId: "hb-1",
    targetSystem: "Personnel Email System",
    sourceIP: "192.168.smtp.relay",
    detectedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
    title: "Spear-Phishing Campaign",
    description: "Targeted phishing emails mimicking MUST (Swedish Military Intelligence) detected. 3 accounts quarantined.",
  },
  {
    id: "ct-6",
    type: "ddos",
    severity: "medium",
    status: "mitigated",
    targetBaseId: null,
    targetSystem: "Command Portal External API",
    sourceIP: "Botnet — Multiple",
    detectedAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    title: "DDoS Attack",
    description: "14.3 Gbps flood on public API gateway. Scrubbing center redirected traffic. Service degraded 7 min.",
  },
];

export const mockAuditLog: AuditLogEntry[] = [
  {
    id: "al-1",
    timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
    actor: "CMDR.LINDQVIST",
    action: "relocate",
    target: "Väg-bas Alfa",
    detail: "Relocated base to E18 junction, Södertälje sector",
    severity: "warning",
  },
  {
    id: "al-2",
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    actor: "AI-ASSISTANT",
    action: "ai_query",
    target: "Väg-bas Bravo",
    detail: "AI suggested relocation to Jämtland forest corridor",
    severity: "info",
  },
  {
    id: "al-3",
    timestamp: new Date(Date.now() - 11 * 60000).toISOString(),
    actor: "OPR.BERG",
    action: "assign",
    target: "Väg-bas Alfa",
    detail: "Changed aircraft count: 2 → 4, fuel: 60% → 80%",
    severity: "info",
  },
  {
    id: "al-4",
    timestamp: new Date(Date.now() - 18 * 60000).toISOString(),
    actor: "CMDR.LINDQVIST",
    action: "create",
    target: "Väg-bas Delta [NEW]",
    detail: "New road base activated at grid GRID-220-280",
    severity: "warning",
  },
  {
    id: "al-5",
    timestamp: new Date(Date.now() - 22 * 60000).toISOString(),
    actor: "CYBER.MONITOR",
    action: "alert_ack",
    target: "Intrusion Detection System",
    detail: "CT-002: Brute-force on comms gateway — escalated to CERT",
    severity: "critical",
  },
  {
    id: "al-6",
    timestamp: new Date(Date.now() - 35 * 60000).toISOString(),
    actor: "OPR.SVENSSON",
    action: "schedule",
    target: "Luleå / Kallax",
    detail: "AI scheduled safe operational window: 0400–1600Z",
    severity: "info",
  },
  {
    id: "al-7",
    timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
    actor: "CMDR.LINDQVIST",
    action: "login",
    target: "Central Command Portal",
    detail: "Authenticated — Role: COMMANDER",
    severity: "info",
  },
];
