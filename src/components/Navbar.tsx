import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Shield, Bell, Radio, Home } from "lucide-react";
import { SimulationBar } from "@/components/SimulationBar";

interface NavItem {
  label: string;
  path: string;
}

interface NavbarProps {
  items: NavItem[];
  title: string;
  subtitle?: string;
}

export function Navbar({ items, title, subtitle }: NavbarProps) {
  const location = useLocation();
  const isBasePage = location.pathname.startsWith("/base");

  return (
    <header className="shrink-0">
      <div className="border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            {isBasePage && (
              <Link 
                to="/command" 
                className="p-1.5 mr-1 text-muted-foreground hover:text-primary hover:bg-secondary transition-colors rounded-md"
                title="Return to Central Command"
              >
                <Home className="h-5 w-5" />
              </Link>
            )}
            <Shield className="h-6 w-6 text-primary" />
            <div>
              <h1 className="font-mono text-sm font-bold tracking-wider text-foreground uppercase">
                {title}
              </h1>
              {subtitle && (
                <p className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <nav className="flex items-center gap-1">
            {items.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "px-3 py-1.5 font-mono text-xs font-medium tracking-wide rounded transition-colors uppercase",
                    isActive
                      ? "bg-primary/20 text-primary border border-primary/30"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-tactical-green tracking-wider">
              <Radio className="h-3 w-3 animate-pulse-slow" />
              SYSTEM ONLINE
            </div>
            <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-tactical-red" />
            </button>
          </div>
        </div>
      </div>
      <SimulationBar />
    </header>
  );
}
