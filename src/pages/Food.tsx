import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, LocateFixed, MapPin, Search, ShoppingBag, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  FOOD_CUSTOMER_EMAIL_KEY,
  FOOD_CUSTOMER_TOKEN_KEY,
  foodOrdersAPI,
  type FoodOrder,
} from "@/lib/foodOrdersAPI";
import { restaurantsAPI, type Restaurant } from "@/lib/restaurantsAPI";
import { menuItemsAPI, type MenuItem } from "@/lib/menuItemsAPI";
import { toast } from "sonner";

const FOOD_CUSTOMER_NAME_KEY = "garhbeta_food_customer_name";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            ux_mode?: "popup" | "redirect";
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: string;
              shape?: "rectangular" | "pill" | "circle" | "square";
              width?: string | number;
            },
          ) => void;
        };
      };
    };
  }
}

const Food = () => {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [mapLink, setMapLink] = useState("");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerToken, setCustomerToken] = useState("");
  const [myOrders, setMyOrders] = useState<FoodOrder[]>([]);

  useEffect(() => {
    const loadRestaurants = async () => {
      const data = await restaurantsAPI.getAll();
      setRestaurants(data);
      if (data.length > 0) setRestaurantId(data[0].id ?? null);
    };
    void loadRestaurants();

    const savedToken = localStorage.getItem(FOOD_CUSTOMER_TOKEN_KEY) ?? "";
    const savedEmail = localStorage.getItem(FOOD_CUSTOMER_EMAIL_KEY) ?? "";
    const savedName = localStorage.getItem(FOOD_CUSTOMER_NAME_KEY) ?? "";
    if (savedToken && savedEmail) {
      setCustomerToken(savedToken);
      setCustomerEmail(savedEmail);
      if (savedName) setCustomerName(savedName);
      void loadMyOrders(savedToken);
    }
  }, []);

  useEffect(() => {
    const loadMenu = async () => {
      if (!restaurantId) {
        setMenuItems([]);
        return;
      }
      const data = await menuItemsAPI.getByRestaurant(restaurantId);
      setMenuItems(data);
      setCart({});
    };
    void loadMenu();
  }, [restaurantId]);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
    if (!clientId) return;

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;

    script.onload = () => {
      const buttonContainer = document.getElementById("google-signin-button");
      if (!window.google || !buttonContainer) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: { credential: string }) => {
          try {
            const payload = JSON.parse(atob(response.credential.split(".")[1]));
            const emailFromGoogle = String(payload.email ?? "").toLowerCase();
            const nameFromGoogle = String(payload.name ?? "").trim();
            if (!emailFromGoogle) {
              toast.error("Google login failed");
              return;
            }

            const session = await foodOrdersAPI.loginWithEmail(emailFromGoogle);
            if (!session) {
              toast.error("Login failed");
              return;
            }

            localStorage.setItem(FOOD_CUSTOMER_TOKEN_KEY, session.token);
            localStorage.setItem(FOOD_CUSTOMER_EMAIL_KEY, session.email);
            if (nameFromGoogle) localStorage.setItem(FOOD_CUSTOMER_NAME_KEY, nameFromGoogle);
            setCustomerToken(session.token);
            setCustomerEmail(session.email);
            if (nameFromGoogle) setCustomerName(nameFromGoogle);
            toast.success("Logged in with Google");
            void loadMyOrders(session.token);
          } catch {
            toast.error("Google login failed");
          }
        },
        ux_mode: "popup",
      });

      buttonContainer.innerHTML = "";
      window.google.accounts.id.renderButton(buttonContainer, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: 260,
      });
    };

    document.body.appendChild(script);
    return () => {
      script.remove();
    };
  }, []);

  const filteredRestaurants = useMemo(
    () =>
      restaurants.filter((r) =>
        r.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [restaurants, search],
  );

  const selectedRestaurant = useMemo(
    () => restaurants.find((r) => r.id === restaurantId) ?? null,
    [restaurants, restaurantId],
  );

  const cartRows = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([name, qty]) => {
          const menu = menuItems.find((m) => m.itemName === name);
          return {
            name,
            qty,
            price: menu?.price ?? 0,
            lineTotal: (menu?.price ?? 0) * qty,
          };
        }),
    [cart],
  );

  const subtotal = useMemo(
    () => cartRows.reduce((sum, row) => sum + row.lineTotal, 0),
    [cartRows],
  );
  const deliveryFee = subtotal > 0 ? 20 : 0;
  const grandTotal = subtotal + deliveryFee;

  const loadMyOrders = async (token: string) => {
    const data = await foodOrdersAPI.getMine(token);
    setMyOrders(data);
  };

  const handleLogout = () => {
    localStorage.removeItem(FOOD_CUSTOMER_TOKEN_KEY);
    localStorage.removeItem(FOOD_CUSTOMER_EMAIL_KEY);
    localStorage.removeItem(FOOD_CUSTOMER_NAME_KEY);
    setCustomerToken("");
    setCustomerEmail("");
    setMyOrders([]);
    toast.success("Logged out");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!restaurantId) {
      toast.error("Please select a restaurant");
      return;
    }
    if (cartRows.length === 0) {
      toast.error("Please add at least one item");
      return;
    }

    setIsSubmitting(true);

    const foodItem = cartRows.map((row) => `${row.qty}x ${row.name}`).join(", ");
    const quantity = cartRows.reduce((sum, row) => sum + row.qty, 0);

    const success = await foodOrdersAPI.create({
      restaurantId: restaurantId ?? undefined,
      customerName,
      phone,
      address,
      foodItem,
      quantity,
      notes,
    }, customerToken);

    setIsSubmitting(false);

    if (!success) {
      toast.error("Failed to place order");
      return;
    }

    setCustomerName("");
    setPhone("");
    setAddress("");
    setMapLink("");
    if (restaurants.length > 0) setRestaurantId(restaurants[0].id ?? null);
    setCart({});
    setNotes("");
    toast.success("Order placed successfully");
    void loadMyOrders(customerToken);
  };

  const increaseItem = (name: string) => {
    setCart((prev) => ({ ...prev, [name]: (prev[name] ?? 0) + 1 }));
  };

  const decreaseItem = (name: string) => {
    setCart((prev) => {
      const next = { ...prev };
      const current = next[name] ?? 0;
      if (current <= 1) {
        delete next[name];
      } else {
        next[name] = current - 1;
      }
      return next;
    });
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported in this browser");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const googleMapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
        const locationText = `Current Location: Lat ${latitude.toFixed(6)}, Lng ${longitude.toFixed(6)}\nGoogle Maps: ${googleMapsLink}`;
        setAddress((prev) => (prev ? `${prev}\n${locationText}` : locationText));
        setMapLink(googleMapsLink);
        setIsLocating(false);
        toast.success("Current location and Google Maps link added");
      },
      (error) => {
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          toast.error("Location permission denied");
          return;
        }
        toast.error("Unable to fetch current location");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-background to-background">
      <div className="section-container py-6 md:py-8">
        <div className="mb-6 flex items-center justify-between gap-2">
          <Link to="/" className="inline-flex items-center">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <a href="#track-orders">
              <Button variant="outline" size="sm">Food Orders</Button>
            </a>
            <Link to="/foodadmin">
              <Button variant="outline" size="sm">Food Admin</Button>
            </Link>
          </div>
        </div>

        <Card className="p-5 md:p-6 mb-6 bg-gradient-to-r from-orange-500 to-amber-500 text-white border-none shadow-lg">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Good Food Delivery</h1>
          <p className="text-white/90 mb-4">Order like Swiggy from your favorite Garhbeta restaurants.</p>
          <div className="relative max-w-xl">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search restaurants..."
              className="pl-9 bg-white text-foreground"
            />
          </div>
        </Card>

        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-3">Restaurants</h2>
          {restaurants.length === 0 ? (
            <Card className="p-5">
              <p className="text-sm text-muted-foreground">
                No restaurants added yet. Add from Food Admin.
              </p>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRestaurants.map((restaurant, idx) => {
                const active = restaurant.id === restaurantId;
                return (
                  <button
                    key={restaurant.id}
                    type="button"
                    onClick={() => setRestaurantId(restaurant.id ?? null)}
                    className={`text-left rounded-xl border p-4 transition ${
                      active ? "border-orange-500 bg-orange-50 shadow" : "border-border bg-card hover:bg-accent/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="font-semibold">{restaurant.name}</p>
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded bg-emerald-600 text-white">
                        <Star className="w-3 h-3 fill-current" />
                        {(4 + (idx % 7) / 10).toFixed(1)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 mt-0.5" />
                      {restaurant.address}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">{restaurant.phone}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6">
          <Card className="p-5 md:p-6">
            <h2 className="text-xl font-semibold mb-4">Menu</h2>
            <div className="grid md:grid-cols-2 gap-3">
              {menuItems.map((item) => {
                const qty = cart[item.itemName] ?? 0;
                return (
                  <div key={item.id ?? item.itemName} className="border rounded-lg p-4 bg-card">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{item.itemName}</p>
                        <p className="text-xs text-muted-foreground">{item.category}</p>
                        <p className="text-sm mt-1 font-semibold">Rs. {item.price}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button type="button" size="sm" variant="outline" onClick={() => decreaseItem(item.itemName)}>
                          -
                        </Button>
                        <span className="text-sm min-w-4 text-center">{qty}</span>
                        <Button type="button" size="sm" onClick={() => increaseItem(item.itemName)}>
                          +
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {menuItems.length === 0 ? (
                <p className="text-sm text-muted-foreground md:col-span-2">
                  No menu items available for this restaurant yet.
                </p>
              ) : null}
            </div>
          </Card>

          <Card className="p-5 md:p-6 lg:sticky lg:top-6 h-fit">
            <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              Your Order
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              {selectedRestaurant ? `Ordering from ${selectedRestaurant.name}` : "Select a restaurant"}
            </p>

            <div className="space-y-2 mb-4">
              {cartRows.length === 0 ? (
                <p className="text-sm text-muted-foreground">Cart is empty.</p>
              ) : (
                cartRows.map((row) => (
                  <div key={row.name} className="flex items-center justify-between text-sm">
                    <span>{row.qty}x {row.name}</span>
                    <span>Rs. {row.lineTotal}</span>
                  </div>
                ))
              )}
            </div>

            <div className="border-t pt-3 mb-4 text-sm space-y-1">
              <div className="flex justify-between"><span>Subtotal</span><span>Rs. {subtotal}</span></div>
              <div className="flex justify-between"><span>Delivery</span><span>Rs. {deliveryFee}</span></div>
              <div className="flex justify-between font-semibold text-base"><span>Total</span><span>Rs. {grandTotal}</span></div>
            </div>

            {!customerToken ? (
              <div className="space-y-3 mb-4">
                <p className="text-sm text-muted-foreground">
                  Login with Google to place order and track status.
                </p>
                <div id="google-signin-button" />
                {!import.meta.env.VITE_GOOGLE_CLIENT_ID ? (
                  <p className="text-xs text-muted-foreground">
                    Google login unavailable: set <code>VITE_GOOGLE_CLIENT_ID</code> in environment.
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="mb-4 rounded-md border bg-muted/40 p-3 text-sm">
                <p>
                  Logged in as <span className="font-medium">{customerEmail}</span>
                </p>
                <Button variant="outline" size="sm" className="mt-2" onClick={handleLogout}>
                  Logout
                </Button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="customerName">Name</Label>
                <Input
                  id="customerName"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="address">Address</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleUseCurrentLocation}
                    disabled={isLocating}
                  >
                    <LocateFixed className="w-4 h-4 mr-2" />
                    {isLocating ? "Locating..." : "Use Current Location"}
                  </Button>
                </div>
                <Textarea
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
                {mapLink ? (
                  <p className="text-xs text-muted-foreground">
                    Map Link:{" "}
                    <a href={mapLink} target="_blank" rel="noreferrer" className="underline">
                      Open in Google Maps
                    </a>
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <Button
                type="submit"
                disabled={isSubmitting || !customerToken || restaurants.length === 0 || !restaurantId || cartRows.length === 0}
                className="w-full"
              >
                {isSubmitting ? "Placing Order..." : "Place Order"}
              </Button>
            </form>

            {customerToken ? (
              <div id="track-orders" className="mt-5 pt-4 border-t">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold">Track My Orders</h3>
                  <Button variant="outline" size="sm" onClick={() => void loadMyOrders(customerToken)}>
                    Refresh
                  </Button>
                </div>
                <div className="space-y-2">
                  {myOrders.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No orders yet.</p>
                  ) : (
                    myOrders.slice(0, 6).map((order) => (
                      <div key={order.id} className="rounded-md border p-3 text-sm">
                        <p className="font-medium">{order.restaurantName ?? "Restaurant"}</p>
                        <p className="text-muted-foreground">{order.foodItem}</p>
                        <p className="text-xs mt-1">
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
                            {(order.status ?? "pending").replaceAll("_", " ")}
                          </span>
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : null}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Food;
