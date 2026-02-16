import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Trash2, XCircle, Truck } from "lucide-react";
import { ADMIN_TOKEN_KEY, busesAPI } from "@/lib/busesAPI";
import { foodOrdersAPI, type FoodOrder } from "@/lib/foodOrdersAPI";
import { restaurantsAPI, type Restaurant } from "@/lib/restaurantsAPI";
import { menuItemsAPI, type MenuItem } from "@/lib/menuItemsAPI";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const FoodAdmin = () => {
  const [token, setToken] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [orders, setOrders] = useState<FoodOrder[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [restaurantName, setRestaurantName] = useState("");
  const [restaurantAddress, setRestaurantAddress] = useState("");
  const [restaurantPhone, setRestaurantPhone] = useState("");
  const [menuRestaurantId, setMenuRestaurantId] = useState<number | null>(null);
  const [menuItemName, setMenuItemName] = useState("");
  const [menuItemPrice, setMenuItemPrice] = useState("");
  const [menuItemCategory, setMenuItemCategory] = useState("Main Course");
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    const savedToken = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (savedToken) setToken(savedToken);
  }, []);

  useEffect(() => {
    if (token) {
      void loadOrders();
      void loadRestaurants();
    } else {
      setRestaurants([]);
      setMenuItems([]);
    }
  }, [token]);

  useEffect(() => {
    if (!menuRestaurantId) {
      setMenuItems([]);
      return;
    }
    void loadMenuItems(menuRestaurantId);
  }, [menuRestaurantId]);

  const loadOrders = async () => {
    const data = await foodOrdersAPI.getAll(token);
    setOrders(data);
  };

  const loadRestaurants = async () => {
    const data = await restaurantsAPI.getAll();
    setRestaurants(data);
    if (data.length > 0 && !menuRestaurantId) {
      setMenuRestaurantId(data[0].id ?? null);
    }
  };

  const loadMenuItems = async (restaurantId: number) => {
    const data = await menuItemsAPI.getByRestaurant(restaurantId);
    setMenuItems(data);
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

  const handleStatusChange = async (
    id: number | undefined,
    status: "accepted" | "rejected" | "on_the_way" | "delivered",
  ) => {
    if (!id) return;
    const success = await foodOrdersAPI.updateStatus(id, status, token);
    if (!success) {
      toast.error("Failed to update order");
      return;
    }
    setOrders((prev) => prev.map((order) => (order.id === id ? { ...order, status } : order)));
    toast.success(`Order marked as ${status.replaceAll("_", " ")}`);
  };

  const handleAddRestaurant = async (event: FormEvent) => {
    event.preventDefault();
    const success = await restaurantsAPI.create(
      { name: restaurantName, address: restaurantAddress, phone: restaurantPhone },
      token,
    );
    if (!success) {
      toast.error("Failed to add restaurant");
      return;
    }
    setRestaurantName("");
    setRestaurantAddress("");
    setRestaurantPhone("");
    toast.success("Restaurant added");
    void loadRestaurants();
  };

  const handleDeleteRestaurant = async (id?: number) => {
    if (!id) return;
    const confirmed = window.confirm("Delete this restaurant?");
    if (!confirmed) return;

    const success = await restaurantsAPI.delete(id, token);
    if (!success) {
      toast.error("Failed to delete restaurant");
      return;
    }
    setRestaurants((prev) => prev.filter((restaurant) => restaurant.id !== id));
    if (menuRestaurantId === id) {
      setMenuRestaurantId(null);
      setMenuItems([]);
    }
    toast.success("Restaurant deleted");
  };

  const handleAddMenuItem = async (event: FormEvent) => {
    event.preventDefault();
    if (!menuRestaurantId) {
      toast.error("Select a restaurant for menu item");
      return;
    }

    const success = await menuItemsAPI.create(
      menuRestaurantId,
      {
        itemName: menuItemName,
        price: Number(menuItemPrice),
        category: menuItemCategory,
      },
      token,
    );
    if (!success) {
      toast.error("Failed to add menu item");
      return;
    }
    setMenuItemName("");
    setMenuItemPrice("");
    setMenuItemCategory("Main Course");
    toast.success("Menu item added");
    void loadMenuItems(menuRestaurantId);
  };

  const handleDeleteMenuItem = async (id?: number) => {
    if (!id) return;
    const success = await menuItemsAPI.delete(id, token);
    if (!success) {
      toast.error("Failed to delete menu item");
      return;
    }
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
    toast.success("Menu item deleted");
  };

  const extractMapLink = (text: string) => {
    const match = text.match(/https?:\/\/[^\s]+/i);
    return match?.[0] ?? "";
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="section-container py-8">
        <div className="mb-6 flex items-center justify-between gap-2">
          <Link to="/" className="inline-flex items-center">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <a href="#food-orders">
            <Button variant="outline" size="sm">Food Orders</Button>
          </a>
        </div>

        <h1 className="text-3xl font-bold mb-6">Food Admin</h1>

        {!token ? (
          <Card className="p-6 max-w-xl">
            <h2 className="text-xl font-semibold mb-4">Admin Login</h2>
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
              <h2 className="text-xl font-semibold mb-4">Add Restaurant</h2>
              <form onSubmit={handleAddRestaurant} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="restaurantName">Restaurant Name</Label>
                  <Input
                    id="restaurantName"
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="restaurantAddress">Address</Label>
                  <Input
                    id="restaurantAddress"
                    value={restaurantAddress}
                    onChange={(e) => setRestaurantAddress(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="restaurantPhone">Phone</Label>
                  <Input
                    id="restaurantPhone"
                    value={restaurantPhone}
                    onChange={(e) => setRestaurantPhone(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit">Add Restaurant</Button>
              </form>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Restaurants</h2>
                <Button variant="outline" size="sm" onClick={loadRestaurants}>
                  Refresh
                </Button>
              </div>
              <div className="space-y-3">
                {restaurants.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No restaurants added yet.</p>
                ) : (
                  restaurants.map((restaurant) => (
                    <div key={restaurant.id} className="border rounded-md p-4 flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold">{restaurant.name}</p>
                        <p className="text-sm text-muted-foreground">{restaurant.address}</p>
                        <p className="text-sm text-muted-foreground">{restaurant.phone}</p>
                      </div>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteRestaurant(restaurant.id)}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Manage Restaurant Menu</h2>
              <form onSubmit={handleAddMenuItem} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="menuRestaurant">Restaurant</Label>
                  <select
                    id="menuRestaurant"
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={menuRestaurantId ?? ""}
                    onChange={(e) => setMenuRestaurantId(Number(e.target.value))}
                    required
                    disabled={restaurants.length === 0}
                  >
                    {restaurants.map((restaurant) => (
                      <option key={restaurant.id} value={restaurant.id}>
                        {restaurant.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="menuItemName">Item Name</Label>
                  <Input
                    id="menuItemName"
                    value={menuItemName}
                    onChange={(e) => setMenuItemName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="menuItemPrice">Price</Label>
                  <Input
                    id="menuItemPrice"
                    type="number"
                    min={1}
                    value={menuItemPrice}
                    onChange={(e) => setMenuItemPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="menuItemCategory">Category</Label>
                  <Input
                    id="menuItemCategory"
                    value={menuItemCategory}
                    onChange={(e) => setMenuItemCategory(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" disabled={restaurants.length === 0}>
                  Add Menu Item
                </Button>
              </form>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Current Menu Items</h3>
                  {menuRestaurantId ? (
                    <Button variant="outline" size="sm" onClick={() => void loadMenuItems(menuRestaurantId)}>
                      Refresh
                    </Button>
                  ) : null}
                </div>
                {menuItems.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No menu items for selected restaurant.</p>
                ) : (
                  menuItems.map((item) => (
                    <div key={item.id} className="border rounded-md p-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{item.itemName}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.category} | Rs. {item.price}
                        </p>
                      </div>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteMenuItem(item.id)}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card id="food-orders" className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Food Orders</h2>
                <Button variant="outline" size="sm" onClick={loadOrders}>
                  Refresh
                </Button>
              </div>
              <div className="space-y-3">
                {orders.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No food orders found.</p>
                ) : (
                  orders.map((order) => (
                    <div key={order.id} className="border rounded-md p-4 flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold">{order.customerName}</p>
                        <p className="text-sm text-muted-foreground">
                          Restaurant: {order.restaurantName ?? "N/A"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {order.foodItem} x {order.quantity}
                        </p>
                        <p className="text-sm text-muted-foreground">{order.phone}</p>
                        <p className="text-sm text-muted-foreground whitespace-pre-line">{order.address}</p>
                        {extractMapLink(order.address) ? (
                          <p className="text-xs mt-1">
                            Map:{" "}
                            <a
                              href={extractMapLink(order.address)}
                              target="_blank"
                              rel="noreferrer"
                              className="underline text-blue-600"
                            >
                              Open in Google Maps
                            </a>
                          </p>
                        ) : null}
                        {order.notes ? <p className="text-sm mt-1">Note: {order.notes}</p> : null}
                        <p className="text-xs mt-2 text-muted-foreground">
                          Status:{" "}
                          <span
                            className={
                              order.status === "accepted" || order.status === "delivered"
                                ? "text-green-600 font-medium"
                                : order.status === "rejected"
                                  ? "text-red-600 font-medium"
                                  : order.status === "on_the_way"
                                    ? "text-blue-600 font-medium"
                                    : "text-amber-600 font-medium"
                            }
                          >
                            {order.status ?? "pending"}
                          </span>
                        </p>
                      </div>
                      <div className="flex flex-col gap-2 min-w-[130px]">
                        <Button
                          size="sm"
                          onClick={() => handleStatusChange(order.id, "accepted")}
                          disabled={order.status === "accepted" || order.status === "on_the_way" || order.status === "delivered"}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(order.id, "rejected")}
                          disabled={order.status === "rejected" || order.status === "delivered"}
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(order.id, "on_the_way")}
                          disabled={order.status !== "accepted"}
                        >
                          <Truck className="w-4 h-4 mr-2" />
                          On The Way
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(order.id, "delivered")}
                          disabled={order.status !== "on_the_way"}
                        >
                          Delivered
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodAdmin;
