import { Bell, Check, Info, AlertTriangle, Truck, ShieldAlert, X } from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotifications, type Notification } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

const NotificationIcon = ({ type }: { type: Notification["type"] }) => {
  switch (type) {
    case "shipment":
      return <Truck className="h-4 w-4 text-tactical-blue" />;
    case "incident":
      return <AlertTriangle className="h-4 w-4 text-tactical-yellow" />;
    case "system":
      return <Info className="h-4 w-4 text-tactical-green" />;
    case "security":
      return <ShieldAlert className="h-4 w-4 text-tactical-red" />;
    default:
      return <Bell className="h-4 w-4" />;
  }
};

export function NotificationDropdown() {
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead, 
    clearNotification 
  } = useNotifications();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors outline-none">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-tactical-red animate-pulse" />
          )}
        </button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-[380px] p-0 bg-background/95 backdrop-blur-md border-border shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <DropdownMenuLabel className="p-0 font-mono text-xs font-bold tracking-widest uppercase">
              Notifications
            </DropdownMenuLabel>
            {unreadCount > 0 && (
              <Badge variant="secondary" className="px-1.5 py-0 text-[10px] bg-primary/10 text-primary border-primary/20">
                {unreadCount} NEW
              </Badge>
            )}
          </div>
          <button 
            onClick={() => markAllAsRead()}
            className="text-[10px] font-mono font-bold text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
          >
            <Check className="h-3 w-3" />
            MARK ALL AS READ
          </button>
        </div>

        <ScrollArea className="h-[400px]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
              <Bell className="h-8 w-8 mb-2 opacity-20" />
              <p className="text-xs font-mono uppercase tracking-widest italic">Clear signal status</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {notifications.map((notification) => (
                <div 
                  key={notification.id}
                  className={cn(
                    "flex flex-col p-4 border-b border-border/50 transition-colors relative group",
                    !notification.read ? "bg-primary/5 shadow-[inset_2px_0_0_0_#9b87f5]" : "hover:bg-secondary/30"
                  )}
                  onClick={() => !notification.read && markAsRead(notification.id)}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "mt-0.5 p-1.5 rounded bg-background border border-border shadow-sm",
                      !notification.read && "border-primary/20"
                    )}>
                      <NotificationIcon type={notification.type} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h4 className={cn(
                          "text-xs font-bold font-mono tracking-tight truncate uppercase",
                          !notification.read ? "text-foreground" : "text-muted-foreground text-opacity-80"
                        )}>
                          {notification.title}
                        </h4>
                        <span className="text-[10px] font-mono text-muted-foreground whitespace-nowrap opacity-60">
                          {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                        </span>
                      </div>
                      <p className={cn(
                        "text-[11px] leading-relaxed",
                        !notification.read ? "text-foreground/90" : "text-muted-foreground"
                      )}>
                        {notification.message}
                      </p>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        clearNotification(notification.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-tactical-red transition-all"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        
        <div className="px-4 py-2 border-t border-border bg-secondary/20">
          <button className="w-full text-center text-[10px] font-mono font-bold text-muted-foreground hover:text-primary tracking-widest transition-colors py-1 uppercase">
            View All Broadcasts
          </button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
