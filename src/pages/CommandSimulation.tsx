import { Navbar } from "@/components/Navbar";
import { LogisticsDashboard } from "@/components/LogisticsDashboard";
import { MissionPipeline } from "@/components/MissionPipeline";
import { CombatLog } from "@/components/CombatLog";

const navItems = [
    { label: "Overview", path: "/command" },
    { label: "Bases", path: "/command/bases" },
    { label: "Aircraft", path: "/command/aircraft" },
    { label: "Simulation", path: "/command/simulation" },
    { label: "Road Base", path: "/command/roadbase" },
    { label: "Incidents", path: "/command/incidents" },
];

export default function CommandSimulation() {
    return (
        <div className="flex h-screen flex-col bg-background tactical-grid">
            <Navbar title="Central Command" subtitle="Flygvapnet — Tactical Simulation" items={navItems} />

            <div className="flex flex-1 overflow-hidden p-6 gap-6">
                {/* Logistics Column */}
                <div className="w-[300px] flex flex-col gap-4">
                    <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-border">
                        <LogisticsDashboard />
                    </div>
                </div>

                {/* Mission Pipeline Column (Center - Main) */}
                <div className="flex-1 flex flex-col gap-4">
                    <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-border">
                        <MissionPipeline />
                    </div>
                </div>

                {/* Tactical Feed Column (Right) */}
                <div className="w-[350px] flex flex-col gap-4">
                    <div className="h-[400px]">
                        <CombatLog />
                    </div>
                    <div className="flex-1 rounded-lg border border-border bg-card/30 p-4">
                        <h3 className="font-mono text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">
                            SIMULATION PARAMETERS
                        </h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center text-[10px] font-mono">
                                <span className="text-muted-foreground">ENGINE:</span>
                                <span className="text-tactical-green font-bold">DISCRETE-TIME v2.0</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] font-mono">
                                <span className="text-muted-foreground">LATENCY:</span>
                                <span className="text-tactical-green font-bold">1ms (LOCAL)</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] font-mono">
                                <span className="text-muted-foreground">UPLINK:</span>
                                <span className="text-tactical-green font-bold">SECURE</span>
                            </div>
                        </div>
                        <div className="mt-8 p-3 rounded border border-primary/20 bg-primary/5">
                            <p className="font-mono text-[9px] text-primary leading-relaxed uppercase">
                                THIS IS A LIVE TACTICAL ENVIRONMENT. CHANGES MADE HERE IMPACT REAL-WORLD ASSET DISTRIBUTIONS RECORDED IN THE CENTRAL COMMAND DATABASE.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
