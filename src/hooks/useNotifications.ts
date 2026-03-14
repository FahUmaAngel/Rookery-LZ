import { useState, useCallback } from "react";

export type NotificationType = "shipment" | "incident" | "system" | "security";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    type: "incident",
    title: "Critical Incident",
    message: "Potential security breach detected in Sector 7G. Tactical teams standby.",
    timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 mins ago
    read: false,
  },
  {
    id: "2",
    type: "shipment",
    title: "Shipment Delayed",
    message: "LZ-442 inbound shipment delayed by 45 minutes due to atmospheric interference.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    read: false,
  },
  {
    id: "3",
    type: "system",
    title: "System Update",
    message: "Navigation sub-systems successfully patched to version 4.2.0.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
    read: true,
  },
  {
    id: "4",
    type: "security",
    title: "Access Granted",
    message: "New clearance level 'Sentinel' granted for User ID #2944.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 24 hours ago
    read: true,
  },
];

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotification,
  };
}
