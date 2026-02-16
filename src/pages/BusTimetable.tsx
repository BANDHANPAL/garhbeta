import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { busesAPI, type Bus } from "@/lib/busesAPI";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import busStandImage from "@/assets/busstand.jpg";

const BusTimetable = () => {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadBuses = async () => {
    setIsLoading(true);
    const data = await busesAPI.getAll();
    setBuses(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadBuses();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background/95 backdrop-blur-sm sticky top-0 z-40">
        <div className="section-container py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Bus Timetable</h1>
              <p className="text-sm text-muted-foreground">{buses.length} buses listed</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <img
              src={busStandImage}
              alt="Garhbeta Bus Stand"
              className="h-14 w-28 rounded-md object-cover object-center border"
              loading="lazy"
            />
            <Button variant="outline" size="sm" onClick={loadBuses} disabled={isLoading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="section-container py-8">
        <Card className="p-4 md:p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bus Name</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Start Time</TableHead>
                <TableHead>Contact Number</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {buses.length === 0 && !isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No buses available.
                  </TableCell>
                </TableRow>
              ) : (
                buses.map((bus) => (
                  <TableRow key={bus.id}>
                    <TableCell>{bus.busName}</TableCell>
                    <TableCell>{bus.fromLocation}</TableCell>
                    <TableCell>{bus.toLocation}</TableCell>
                    <TableCell>{bus.startTime}</TableCell>
                    <TableCell>{bus.contactNumber}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
};

export default BusTimetable;
