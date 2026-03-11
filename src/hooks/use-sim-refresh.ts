import { useEffect, useRef } from "react";
import { useSimulation } from "@/context/SimulationContext";

/**
 * Auto-refreshes data when the simulation is running.
 * Calls the provided `refetch` callback at an interval based on sim speed.
 */
export function useSimRefresh(refetch: () => void) {
  const sim = useSimulation();
  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;

  useEffect(() => {
    if (!sim.isRunning) return;

    // Refresh every 2 seconds (independent of sim speed — data changes are per-tick anyway)
    const interval = setInterval(() => {
      refetchRef.current();
    }, 2000);

    return () => clearInterval(interval);
  }, [sim.isRunning]);
}
