import { baseLevelColor, type Airbase } from "@/data/mockData";
import { cn } from "@/lib/utils";

interface SwedenMapProps {
  selectedBaseId?: string;
  onBaseSelect: (base: Airbase) => void;
  airbases: Airbase[];
  onMapClick?: (x: number, y: number) => void;
  previewCoordinates?: { x: number, y: number } | null;
}

export function SwedenMap({ selectedBaseId, onBaseSelect, airbases, onMapClick, previewCoordinates }: SwedenMapProps) {
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onMapClick) return;
    
    // Get mouse click relative to SVG viewBox
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    
    // Transform from screen to SVG coordinates
    const cursorPt = pt.matrixTransform(svg.getScreenCTM()?.inverse());
    onMapClick(Math.round(cursorPt.x), Math.round(cursorPt.y));
  };

  return (
    <div className="relative h-full w-full flex items-center justify-center p-4">
      <svg 
        viewBox="0 0 400 500" 
        className={`h-full max-h-[600px] w-auto ${onMapClick ? 'cursor-crosshair' : ''}`}
        onClick={handleSvgClick}
      >
        {/* Sweden outline - simplified */}
        <path
          d="M200 20 L230 30 L260 25 L290 40 L310 70 L300 100 L290 90 L280 120 L300 140 L290 160 L270 180 L260 200 L250 220 L240 250 L230 270 L235 290 L245 300 L240 310 L230 320 L220 330 L210 340 L200 350 L195 360 L200 370 L210 380 L220 390 L225 400 L220 410 L210 420 L195 430 L180 435 L170 425 L165 410 L160 400 L155 390 L150 380 L155 370 L165 360 L170 350 L175 340 L170 330 L160 320 L155 310 L150 300 L145 290 L150 270 L155 250 L160 230 L155 210 L150 190 L160 170 L170 150 L175 130 L180 110 L175 90 L180 70 L185 50 L190 35 Z"
          fill="hsl(220 15% 12%)"
          stroke="hsl(142 50% 42% / 0.3)"
          strokeWidth="1.5"
        />
        {/* Grid overlay */}
        {Array.from({ length: 10 }).map((_, i) => (
          <line
            key={`h-${i}`}
            x1="100"
            y1={50 * i + 20}
            x2="350"
            y2={50 * i + 20}
            stroke="hsl(142 50% 42% / 0.06)"
            strokeWidth="0.5"
          />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line
            key={`v-${i}`}
            x1={50 * i + 120}
            y1="20"
            x2={50 * i + 120}
            y2="450"
            stroke="hsl(142 50% 42% / 0.06)"
            strokeWidth="0.5"
          />
        ))}

        {/* Gotland island */}
        <path
          d="M265 340 L275 335 L280 345 L278 360 L270 370 L262 365 L260 350 Z"
          fill="hsl(220 15% 12%)"
          stroke="hsl(142 50% 42% / 0.3)"
          strokeWidth="1"
        />
        
        {/* Ghost Preview Marker for AI/Click Relocation */}
        {previewCoordinates && (
          <g className="animate-pulse">
            <circle
              cx={previewCoordinates.x}
              cy={previewCoordinates.y}
              r="8"
              fill="none"
              stroke="hsl(45 92% 50%)"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
            <circle
              cx={previewCoordinates.x}
              cy={previewCoordinates.y}
              r="14"
              fill="none"
              stroke="hsl(45 92% 50% / 0.3)"
              strokeWidth="4"
            />
            <text
              x={previewCoordinates.x + 14}
              y={previewCoordinates.y + 4}
              className="fill-accent font-mono text-[9px] tracking-wider"
              style={{ fontFamily: "JetBrains Mono, monospace", fontSize: "9px" }}
            >
              PREVIEW
            </text>
          </g>
        )}

        {/* Base markers */}
        {airbases.map((base) => {
          if (!base.coordinates) return null;
          const isSelected = selectedBaseId === base.id;
          const colorClass = baseLevelColor[base.level];

          return (
            <g
              key={base.id}
              className="cursor-pointer"
              onClick={() => onBaseSelect(base)}
            >
              {/* Selection ring */}
              {isSelected && (
                <circle
                  cx={base.coordinates.x}
                  cy={base.coordinates.y}
                  r="16"
                  fill="none"
                  stroke={
                    base.level === "huvudbas"
                      ? "hsl(142 50% 42%)"
                      : base.level === "sidobas"
                        ? "hsl(210 70% 50%)"
                        : "hsl(45 92% 50%)"
                  }
                  strokeWidth="2"
                  strokeDasharray="4 2"
                  className="animate-pulse-slow"
                />
              )}

              {/* Marker shape */}
              {base.level === "huvudbas" && (
                <polygon
                  points={`${base.coordinates.x},${base.coordinates.y - 10} ${base.coordinates.x + 9},${base.coordinates.y + 5} ${base.coordinates.x - 9},${base.coordinates.y + 5}`}
                  fill={
                    base.status === "operational"
                      ? "hsl(142 50% 42%)"
                      : base.status === "degraded"
                        ? "hsl(45 92% 50%)"
                        : "hsl(0 72% 50%)"
                  }
                  stroke="hsl(220 20% 7%)"
                  strokeWidth="1.5"
                  className={base.status === "offline" ? "opacity-40" : base.status === "degraded" ? "opacity-80" : ""}
                />
              )}
              {base.level === "sidobas" && (
                <rect
                  x={base.coordinates.x - 7}
                  y={base.coordinates.y - 7}
                  width="14"
                  height="14"
                  fill={
                    base.status === "operational"
                      ? "hsl(210 70% 50%)"
                      : base.status === "degraded"
                        ? "hsl(45 92% 50%)"
                        : "hsl(0 72% 50%)"
                  }
                  stroke="hsl(220 20% 7%)"
                  strokeWidth="1.5"
                  rx="2"
                  className={base.status === "offline" ? "opacity-40" : base.status === "degraded" ? "opacity-80" : ""}
                />
              )}
              {base.level === "reservbas" && (
                <circle
                  cx={base.coordinates.x}
                  cy={base.coordinates.y}
                  r="7"
                  fill={
                    base.status === "operational"
                      ? "hsl(45 92% 50%)"
                      : base.status === "degraded"
                        ? "hsl(45 70% 40%)"
                        : "hsl(0 72% 50%)"
                  }
                  stroke="hsl(220 20% 7%)"
                  strokeWidth="1.5"
                  className={base.status === "offline" ? "opacity-40" : base.status === "degraded" ? "opacity-80" : ""}
                />
              )}

              {/* Label */}
              <text
                x={base.coordinates.x + 14}
                y={base.coordinates.y + 4}
                className="fill-foreground font-mono text-[9px] tracking-wider"
                style={{ fontFamily: "JetBrains Mono, monospace", fontSize: "9px" }}
              >
                {base.name.split("/")[0].trim().toUpperCase()}
              </text>
            </g>
          );
        })}

        {/* Legend */}
        <g transform="translate(110, 455)">
          <polygon points="8,0 14,10 2,10" fill="hsl(142 50% 42%)" />
          <text x="20" y="10" style={{ fontFamily: "JetBrains Mono, monospace", fontSize: "8px", fill: "hsl(210 20% 60%)" }}>HUVUDBAS</text>

          <rect x="80" y="0" width="10" height="10" fill="hsl(210 70% 50%)" rx="1" />
          <text x="96" y="10" style={{ fontFamily: "JetBrains Mono, monospace", fontSize: "8px", fill: "hsl(210 20% 60%)" }}>SIDOBAS</text>

          <circle cx="175" cy="5" r="5" fill="hsl(45 92% 50%)" />
          <text x="185" y="10" style={{ fontFamily: "JetBrains Mono, monospace", fontSize: "8px", fill: "hsl(210 20% 60%)" }}>RESERVBAS</text>
        </g>
      </svg>
    </div>
  );
}
