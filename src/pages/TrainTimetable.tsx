import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trainsAPI, type Train } from "@/lib/trainsAPI";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import indianRailwaysImage from "@/assets/indian-railways.jpg";

const TrainTimetable = () => {
  const [trains, setTrains] = useState<Train[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadTrains = async () => {
    setIsLoading(true);
    const data = await trainsAPI.getAll();
    setTrains(data);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadTrains();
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
              <h1 className="text-2xl font-bold text-foreground">Train Timetable</h1>
              <p className="text-sm text-muted-foreground">{trains.length} trains listed</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <img
              src={indianRailwaysImage}
              alt="Indian Railways"
              className="h-14 w-28 rounded-md object-cover object-center border"
              loading="lazy"
            />
            <Button variant="outline" size="sm" onClick={loadTrains} disabled={isLoading}>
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
                <TableHead>Train Name</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Start Time</TableHead>
                <TableHead>Contact Number</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trains.length === 0 && !isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No trains available.
                  </TableCell>
                </TableRow>
              ) : (
                trains.map((train) => (
                  <TableRow key={train.id}>
                    <TableCell>{train.trainName}</TableCell>
                    <TableCell>{train.fromLocation}</TableCell>
                    <TableCell>{train.toLocation}</TableCell>
                    <TableCell>{train.startTime}</TableCell>
                    <TableCell>{train.contactNumber}</TableCell>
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

export default TrainTimetable;
