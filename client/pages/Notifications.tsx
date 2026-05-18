import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Bell, AlertTriangle } from "lucide-react";
import { getDisplayName } from "@/lib/auth";
import { formatJohannesburgDate } from "@/lib/utils";

interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  type: "normal" | "urgent";
  isRead: boolean;
}

const notificationsData: Notification[] = [
  {
    id: "1",
    title: "Shuttle 101 arriving in 5 minutes",
    description: "CPUT CT Campus ↔ Orchard D6",
    time: "8:00",
    type: "urgent",
    isRead: false
  },
  {
    id: "2", 
    title: "Shuttle 105 left 3 minutes ago",
    description: "CPUT CT Campus ↔ Bellville",
    time: "08:10",
    type: "urgent",
    isRead: false
  },
  {
    id: "3",
    title: "Shuttle 103 is delayed",
    description: "Bellville ↔ Toplin", 
    time: "08:15",
    type: "normal",
    isRead: false
  }
];

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    try {
      const raw = localStorage.getItem("notifications");
      if (raw) return JSON.parse(raw) as Notification[];
    } catch {}
    return notificationsData;
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectAll, setSelectAll] = useState<boolean>(false);
  const dateLabel = formatJohannesburgDate();

  // Load from REST API
  useEffect(() => {
    (async () => {
      try {
        const list = await fetch("/api/notifications").then(r => r.ok ? r.json() : notifications);
        if (Array.isArray(list)) {
          setNotifications(list.map((n: any) => ({ id: n.id, title: n.title, description: n.body || n.description, time: n.time || "", type: "normal", isRead: n.status === "read" })));
        }
      } catch {}
    })();
  }, []);

  const markSelected = async (isRead: boolean) => {
    if (selectAll) {
      const updated = notifications.map(n => ({ ...n, isRead }));
      setNotifications(updated);
      try {
        await Promise.all(
          notifications.map(n => fetch(`/api/notifications/${n.id}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: isRead ? "read" : "unread" }),
          }).catch(() => null))
        );
      } catch {}
      return;
    }
    if (!selectedId) return;
    setNotifications(prev => prev.map(n => n.id === selectedId ? { ...n, isRead } : n));
    try {
      await fetch(`/api/notifications/${selectedId}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: isRead ? "read" : "unread" }) });
    } catch {}
  };

  // Persist and notify global listeners when notifications change
  useEffect(() => {
    try {
      localStorage.setItem("notifications", JSON.stringify(notifications));
      window.dispatchEvent(new Event("notifications:updated"));
    } catch {}
  }, [notifications]);

  const markAsRead = () => markSelected(true);
  const markAsUnread = () => markSelected(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Welcome, {getDisplayName()}</h1>
          <p className="text-sm text-gray-600">{dateLabel}</p>
        </div>
      </div>

      {/* Content Area */}
      <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg p-6">
        <div className="bg-white rounded-lg p-6">
          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Checkbox id="select-all" checked={selectAll} onCheckedChange={(v) => setSelectAll(Boolean(v))} />
              <Label htmlFor="select-all" className="text-sm">Select all</Label>
            </div>
            <Button
              onClick={markAsRead}
              disabled={!selectedId && !selectAll}
              className="bg-primary hover:bg-primary/90 text-white disabled:opacity-50"
            >
              Mark as read
            </Button>
            <Button
              onClick={markAsUnread}
              disabled={!selectedId && !selectAll}
              className="bg-primary hover:bg-primary/90 text-white disabled:opacity-50"
            >
              Mark as unread
            </Button>
          </div>

          {/* Notifications Title */}
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Notifications</h2>

          {/* Notifications List */}
          <div className="space-y-4">
            {notifications.map((notification) => {
              const isSelected = selectedId === notification.id;
              return (
                <button
                  key={notification.id}
                  onClick={() => setSelectedId(notification.id)}
                  className={`w-full text-left flex items-start gap-4 p-4 rounded-lg border transition-colors focus:outline-none ${
                    isSelected ? "ring-2 ring-primary" : ""
                  } ${
                    notification.isRead ? "bg-gray-50 border-gray-200" : "bg-white border-gray-300 shadow-sm"
                  }`}
                >
                  {/* Notification Icon */}
                  <div className="p-3 rounded-lg bg-gray-100">
                    <Bell className={`h-6 w-6 ${notification.isRead ? "text-black" : "text-red-500"}`} />
                  </div>

                  {/* Notification Content */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className={`font-medium ${
                          notification.isRead ? "text-gray-600" : "text-gray-900"
                        }`}>
                          {notification.title}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          {notification.description}
                        </p>
                      </div>
                      <span className="text-sm text-gray-500 ml-4">
                        {notification.time}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {notifications.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p>No notifications at this time.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
