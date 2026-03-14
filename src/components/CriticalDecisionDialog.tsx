import { useState } from "react";
import { AlertTriangle, Check, X, Plane, Cpu, Wrench } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface DonorAircraft {
  id: string;
  designation: string;
  reason: string;
}

interface RecipientAircraft {
  id: string;
  designation: string;
  componentsNeeded: string[];
  reason: string;
}

export interface CannibalizationDecision {
  donorAircraft: DonorAircraft;
  recipients: RecipientAircraft[];
  systemThinking: string;
  impactSummary: string;
  riskAssessment: string;
}

interface CriticalDecisionDialogProps {
  open: boolean;
  decision: CannibalizationDecision | null;
  onApprove: () => void;
  onDeny: () => void;
}

export function CriticalDecisionDialog({
  open,
  decision,
  onApprove,
  onDeny,
}: CriticalDecisionDialogProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  if (!decision) return null;

  const handleApprove = () => {
    setIsProcessing(true);
    setTimeout(() => {
      onApprove();
      setIsProcessing(false);
    }, 600);
  };

  const handleDeny = () => {
    setIsProcessing(true);
    setTimeout(() => {
      onDeny();
      setIsProcessing(false);
    }, 400);
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && !isProcessing && onDeny()}>
      <DialogContent className="max-w-2xl bg-black/95 border-tactical-red shadow-[0_0_50px_-12px_rgba(255,50,50,0.3)] p-0 overflow-hidden tactical-grid">
        {/* Header */}
        <div className="bg-tactical-red/20 border-b border-tactical-red/50 p-4 flex items-center justify-between">
          <DialogTitle className="flex items-center gap-2 text-tactical-red font-mono tracking-widest uppercase font-bold text-lg">
            <AlertTriangle className="h-5 w-5 animate-pulse" />
            CRITICAL DECISION — CANNIBALIZATION ADVISORY
          </DialogTitle>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-thin scrollbar-thumb-tactical-red/30 pl-8">
          
          {/* System Thinking */}
          <section className="space-y-2 relative">
             <div className="absolute -left-6 top-1/2 -translate-y-1/2 w-1 h-full bg-primary/30 rounded-full" />
            <h3 className="flex items-center gap-2 text-xs font-mono font-bold text-primary tracking-widest uppercase">
              <Cpu className="h-4 w-4" /> System Thinking
            </h3>
            <div className="p-4 bg-primary/5 border border-primary/20 rounded font-mono text-xs text-primary/90 leading-relaxed shadow-inner">
              {decision.systemThinking}
            </div>
          </section>

          <div className="grid grid-cols-2 gap-6 relative">
             <div className="absolute left-1/2 top-4 bottom-4 w-px bg-border/50 -translate-x-1/2" />
            {/* Donor */}
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 text-xs font-mono font-bold text-tactical-red tracking-widest uppercase">
                <Plane className="h-4 w-4 rotate-45" /> Donor Aircraft
              </h3>
              <div className="p-4 rounded border border-tactical-red/30 bg-tactical-red/5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-foreground">{decision.donorAircraft.designation}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-tactical-red/20 text-tactical-red font-bold">STRIP PARTS</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {decision.donorAircraft.reason}
                </p>
              </div>
            </section>

            {/* Recipients */}
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 text-xs font-mono font-bold text-tactical-green tracking-widest uppercase">
                <Wrench className="h-4 w-4" /> Recipient Aircraft
              </h3>
              <div className="space-y-3">
                {decision.recipients.map((rec, i) => (
                  <div key={i} className="p-3 rounded border border-tactical-green/30 bg-tactical-green/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-foreground">{rec.designation}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-tactical-green/20 text-tactical-green font-bold">RESTORE</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {rec.componentsNeeded.map((comp, j) => (
                         <span key={j} className="text-[9px] font-mono bg-secondary px-1 py-0.5 rounded border border-border/50 text-muted-foreground">+{comp}</span>
                      ))}
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-relaxed mt-1">
                      {rec.reason}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Impact & Risk */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 border border-border bg-secondary/20 rounded">
              <p className="text-[10px] uppercase font-mono text-muted-foreground mb-1 font-bold tracking-wider">IMPACT SUMMARY</p>
              <p className="text-xs text-foreground">{decision.impactSummary}</p>
            </div>
            <div className="p-3 border border-tactical-amber/30 bg-tactical-amber/5 rounded">
              <p className="text-[10px] uppercase font-mono text-tactical-amber mb-1 font-bold tracking-wider">RISK ASSESSMENT</p>
              <p className="text-xs text-tactical-amber/90">{decision.riskAssessment}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-border p-4 bg-background/50 flex justify-end gap-3">
          <button
            onClick={handleDeny}
            disabled={isProcessing}
            className="flex items-center gap-2 px-6 py-2 rounded border border-tactical-red text-tactical-red hover:bg-tactical-red hover:text-white transition-all font-mono font-bold text-xs tracking-widest disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="h-4 w-4" /> DENY
          </button>
          <button
            onClick={handleApprove}
            disabled={isProcessing}
            className="flex items-center gap-2 px-6 py-2 rounded bg-tactical-green text-black hover:bg-tactical-green/80 transition-all font-mono font-bold text-xs tracking-widest disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Check className="h-4 w-4" /> APPROVE
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
