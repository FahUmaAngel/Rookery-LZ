import { cn } from "@/lib/utils";

type StatusType = "operational" | "degraded" | "offline" | "maintenance" | "in-transit" | "grounded" | "open" | "limited" | "closed";

const statusConfig: Record<StatusType, { label: string; className: string }> = {
  operational: { label: "OPERATIONAL", className: "bg-tactical-green/20 text-tactical-green border-tactical-green/40" },
  degraded: { label: "DEGRADED", className: "bg-tactical-amber/20 text-tactical-amber border-tactical-amber/40" },
  offline: { label: "OFFLINE", className: "bg-tactical-red/20 text-tactical-red border-tactical-red/40" },
  maintenance: { label: "MAINTENANCE", className: "bg-tactical-amber/20 text-tactical-amber border-tactical-amber/40" },
  "in-transit": { label: "IN TRANSIT", className: "bg-tactical-blue/20 text-tactical-blue border-tactical-blue/40" },
  grounded: { label: "GROUNDED", className: "bg-tactical-red/20 text-tactical-red border-tactical-red/40" },
  open: { label: "OPEN", className: "bg-tactical-green/20 text-tactical-green border-tactical-green/40" },
  limited: { label: "LIMITED", className: "bg-tactical-amber/20 text-tactical-amber border-tactical-amber/40" },
  closed: { label: "CLOSED", className: "bg-tactical-red/20 text-tactical-red border-tactical-red/40" },
};

export function StatusBadge({ status, className }: { status: StatusType; className?: string }) {
  const config = statusConfig[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase",
        config.className,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", {
        "bg-tactical-green animate-pulse-slow": status === "operational" || status === "open",
        "bg-tactical-amber animate-pulse-slow": status === "degraded" || status === "maintenance" || status === "limited",
        "bg-tactical-red": status === "offline" || status === "grounded" || status === "closed",
        "bg-tactical-blue animate-pulse-slow": status === "in-transit",
      })} />
      {config.label}
    </span>
  );
}
