import { Bell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const notifications = [
  { title: "Bus Update", message: "Extra evening buses added for Garhbeta to Midnapore route." },
  { title: "Timetable Notice", message: "Please arrive 15 minutes before scheduled departure." },
  { title: "Helpdesk", message: "For assistance call: +91 90000 00000" },
];

const NotificationSection = () => {
  return (
    <Card className="bg-white/90 backdrop-blur-md border-white/40 shadow-xl">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Notifications
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {notifications.map((item) => (
          <div key={item.title} className="rounded-md border border-border/70 bg-background/70 p-3">
            <p className="font-medium text-sm">{item.title}</p>
            <p className="text-sm text-muted-foreground mt-1">{item.message}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default NotificationSection;
