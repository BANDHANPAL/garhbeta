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
        <div className="section-container py-3 sm:py-4 flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <Link to="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-foreground truncate">Train Timetable</h1>
              <p className="text-sm text-muted-foreground">{trains.length} trains listed</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <img
              src={indianRailwaysImage}
              alt="Indian Railways"
              className="h-12 w-24 sm:h-14 sm:w-28 rounded-md object-cover object-center border"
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
          <Table className="min-w-[640px]">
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
                    <TableCell className="whitespace-nowrap">{train.trainName}</TableCell>
                    <TableCell className="whitespace-nowrap">{train.fromLocation}</TableCell>
                    <TableCell className="whitespace-nowrap">{train.toLocation}</TableCell>
                    <TableCell>{train.startTime}</TableCell>
                    <TableCell className="whitespace-nowrap">{train.contactNumber}</TableCell>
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
