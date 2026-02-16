import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { notificationsAPI, type NotificationItem } from "@/lib/notificationsAPI";

const NotificationSection = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const loadNotifications = async () => {
      const data = await notificationsAPI.getAll();
      setNotifications(data);
    };
    void loadNotifications();
  }, []);

  return (
    <Card className="bg-white/90 backdrop-blur-md border-white/40 shadow-xl">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Notifications
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {notifications.length === 0 ? (
          <p className="text-sm text-muted-foreground">No notifications available.</p>
        ) : (
          notifications.map((item) => (
            <div key={item.id ?? item.title} className="rounded-md border border-border/70 bg-background/70 p-3">
              <p className="font-medium text-sm">{item.title}</p>
              <p className="text-sm text-muted-foreground mt-1">{item.message}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};

export default NotificationSection;
