import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";
import { ADMIN_TOKEN_KEY, busesAPI, type Bus } from "@/lib/busesAPI";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const Admin = () => {
  const [token, setToken] = useState<string>("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [busName, setBusName] = useState("");
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const [startTime, setStartTime] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [buses, setBuses] = useState<Bus[]>([]);

  useEffect(() => {
    const savedToken = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (savedToken) setToken(savedToken);
  }, []);

  useEffect(() => {
    if (token) {
      void loadBuses();
    } else {
      setBuses([]);
    }
  }, [token]);

  const loadBuses = async () => {
    const data = await busesAPI.getAll();
    setBuses(data);
  };

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    const newToken = await busesAPI.login(username, password);

    if (!newToken) {
      toast.error("Invalid username or password");
      return;
    }

    localStorage.setItem(ADMIN_TOKEN_KEY, newToken);
    setToken(newToken);
    setUsername("");
    setPassword("");
    toast.success("Logged in");
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken("");
    toast.success("Logged out");
  };

  const handleAddBus = async (event: FormEvent) => {
    event.preventDefault();
    const success = await busesAPI.create(
      {
        busName,
        fromLocation,
        toLocation,
        startTime,
        contactNumber,
      },
      token,
    );

    if (!success) {
      toast.error("Failed to add bus");
      return;
    }

    setBusName("");
    setFromLocation("");
    setToLocation("");
    setStartTime("");
    setContactNumber("");
    toast.success("Bus added successfully");
    void loadBuses();
  };

  const handleDeleteBus = async (id?: number) => {
    if (!id) return;

    const confirmed = window.confirm("Delete this bus?");
    if (!confirmed) return;

    const success = await busesAPI.delete(id, token);
    if (!success) {
      toast.error("Failed to delete bus");
      return;
    }

    setBuses((prev) => prev.filter((bus) => bus.id !== id));
    toast.success("Bus deleted");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="section-container py-8">
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>

        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold mb-6">Admin</h1>

          {!token ? (
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Login</h2>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="BOND"
                    required
                  />
                </div>
                <Button type="submit">Login</Button>
              </form>
            </Card>
          ) : (
            <div className="space-y-6">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Add Bus Details</h2>
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    Logout
                  </Button>
                </div>
                <form onSubmit={handleAddBus} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="busName">Bus Name</Label>
                    <Input
                      id="busName"
                      value={busName}
                      onChange={(e) => setBusName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fromLocation">From</Label>
                    <Input
                      id="fromLocation"
                      value={fromLocation}
                      onChange={(e) => setFromLocation(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="toLocation">To</Label>
                    <Input
                      id="toLocation"
                      value={toLocation}
                      onChange={(e) => setToLocation(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="startTime">Start Time</Label>
                    <Input
                      id="startTime"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      placeholder="06:30 AM"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactNumber">Contact Number</Label>
                    <Input
                      id="contactNumber"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit">Add Bus</Button>
                </form>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Existing Buses</h2>
                  <Button variant="outline" size="sm" onClick={loadBuses}>
                    Refresh
                  </Button>
                </div>
                <div className="space-y-3">
                  {buses.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No buses found.</p>
                  ) : (
                    buses.map((bus) => (
                      <div
                        key={bus.id}
                        className="flex items-center justify-between gap-4 border rounded-md p-3"
                      >
                        <div>
                          <p className="font-medium">{bus.busName}</p>
                          <p className="text-sm text-muted-foreground">
                            {bus.fromLocation} to {bus.toLocation} | {bus.startTime} | {bus.contactNumber}
                          </p>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteBus(bus.id)}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;
