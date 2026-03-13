import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Shield, Bell, Radio, Home } from "lucide-react";
import { COMMAND_NAV_ITEMS, type NavItem } from "@/lib/navConstants";
import { SimulationBar } from "@/components/SimulationBar";

interface NavbarProps {
  items?: NavItem[];
  title: string;
  subtitle?: string;
}

export function Navbar({ items = COMMAND_NAV_ITEMS, title, subtitle }: NavbarProps) {
  const location = useLocation();
  const isBasePage = location.pathname.startsWith("/base");

  return (
    <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center px-6 py-3 min-h-[64px]">
        {/* LEFT SECTION: Title & Branding */}
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-8 flex justify-center">
            {isBasePage ? (
              <Link 
                to="/command" 
                className="p-1.5 mr-1 text-muted-foreground hover:text-primary hover:bg-secondary transition-colors rounded-md"
                title="Return to Central Command"
              >
                <Home className="h-5 w-5" />
              </Link>
            ) : (
              <Link 
                to="/command" 
                className={cn(
                  "p-1.5 transition-colors rounded-md",
                  location.pathname === "/command" 
                    ? "text-primary bg-primary/10 pointer-events-none" 
                    : "text-muted-foreground hover:text-primary hover:bg-secondary"
                )}
                title="Return to Central Command"
              >
                <Home className="h-5 w-5" />
              </Link>
            )}
          </div>
          
          <Shield className="h-6 w-6 text-primary flex-shrink-0" />
          <div className="min-w-0">
            <h1 className="font-mono text-sm font-bold tracking-wider text-foreground uppercase truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase truncate">
                {subtitle}
              </p>
            )}
            </div>
          </div>

        {/* CENTER SECTION: Navigation */}
        <nav className="flex items-center gap-1 px-4">
          {items && items.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "px-3 py-1.5 font-mono text-xs font-medium tracking-wide rounded transition-colors uppercase whitespace-nowrap",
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

        {/* RIGHT SECTION: Status & Controls */}
        <div className="flex items-center gap-3 justify-self-end">
          <div className="hidden sm:flex items-center gap-1.5 font-mono text-[10px] text-tactical-green tracking-wider whitespace-nowrap">
            <Radio className="h-3 w-3 animate-pulse-slow" />
            SYSTEM ONLINE
          </div>
          <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
            <Bell className="h-4 w-4" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-tactical-red" />
          </button>
        </div>
      </div>
      <SimulationBar />
    </header>
  );
}
