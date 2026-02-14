import { useState, useEffect } from "react";
import { Trash2, ArrowLeft, Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { bookingsAPI, type Booking } from "@/lib/bookingsAPI";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const Bookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    setIsLoading(true);
    const data = await bookingsAPI.getAll();
    setBookings(data);
    setIsLoading(false);
  };

  const handleDelete = async (id: number | undefined) => {
    if (!id) return;
    const success = await bookingsAPI.delete(id);
    if (success) {
      setBookings(bookings.filter((b) => b.id !== id));
      toast.success("Booking deleted");
    } else {
      toast.error("Failed to delete booking");
    }
  };

  const handleClearAll = async () => {
    if (window.confirm("Are you sure you want to delete all bookings? This cannot be undone.")) {
      const success = await bookingsAPI.deleteAll();
      if (success) {
        setBookings([]);
        toast.success("All bookings cleared");
      } else {
        toast.error("Failed to clear bookings");
      }
    }
  };

  const downloadAsJSON = () => {
    const dataStr = JSON.stringify(bookings, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `garhbeta-bookings-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Bookings downloaded");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin mb-4">
            <RefreshCw className="w-8 h-8 mx-auto" />
          </div>
          <p>Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur-sm sticky top-0 z-40">
        <div className="section-container py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Hotel Bookings</h1>
              <p className="text-sm text-muted-foreground">{bookings.length} total bookings</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={loadBookings}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            {bookings.length > 0 && (
              <>
                <Button variant="outline" size="sm" onClick={downloadAsJSON}>
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
                <Button variant="destructive" size="sm" onClick={handleClearAll}>
                  Clear All
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="section-container py-8">
        {bookings.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground mb-4">No bookings yet</p>
            <p className="text-sm text-muted-foreground mb-6">
              Hotel bookings will appear here. Make sure the backend server is running.
            </p>
            <Link to="/#hotels">
              <Button variant="outline">Go to Hotels</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <Card key={booking.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-foreground text-lg">{booking.hotelName}</h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(booking.createdAt || "").toLocaleString()}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(booking.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="space-y-4 mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Guest Name</label>
                        <p className="text-foreground font-medium">{booking.guestName}</p>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Phone</label>
                        <p className="text-foreground font-medium">{booking.phone}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Check-In</label>
                        <p className="text-foreground">{new Date(booking.checkIn).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Check-Out</label>
                        <p className="text-foreground">{new Date(booking.checkOut).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Guests</label>
                        <p className="text-foreground font-medium">{booking.guests}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <p className="text-xs text-muted-foreground">
                      Booking ID: {booking.id}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;
