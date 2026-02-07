import { useState } from "react";
import { ShoppingBag, Plus, Minus, X, Clock, Bike } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { toast } from "sonner";

const menuItems = [
  { id: 1, name: "Bengali Fish Curry", price: 180, category: "Main Course", time: "30 min" },
  { id: 2, name: "Chicken Kosha", price: 220, category: "Main Course", time: "35 min" },
  { id: 3, name: "Mutton Biryani", price: 280, category: "Rice", time: "40 min" },
  { id: 4, name: "Luchi & Alur Dom", price: 80, category: "Breakfast", time: "20 min" },
  { id: 5, name: "Cholar Dal with Paratha", price: 100, category: "Main Course", time: "25 min" },
  { id: 6, name: "Mishti Doi", price: 50, category: "Dessert", time: "Instant" },
  { id: 7, name: "Rasgulla (6 pcs)", price: 120, category: "Dessert", time: "Instant" },
  { id: 8, name: "Sandesh Box", price: 150, category: "Dessert", time: "Instant" },
  { id: 9, name: "Puchka (10 pcs)", price: 40, category: "Snacks", time: "15 min" },
  { id: 10, name: "Ghugni Chaat", price: 60, category: "Snacks", time: "15 min" },
  { id: 11, name: "Egg Roll", price: 70, category: "Snacks", time: "15 min" },
  { id: 12, name: "Masala Chai (Flask)", price: 100, category: "Beverages", time: "10 min" },
];

const FoodDeliverySection = () => {
  const [cart, setCart] = useState<Record<number, number>>({});
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderData, setOrderData] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const addToCart = (id: number) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => {
      const newCart = { ...prev };
      if (newCart[id] > 1) {
        newCart[id]--;
      } else {
        delete newCart[id];
      }
      return newCart;
    });
  };

  const cartTotal = Object.entries(cart).reduce((total, [id, qty]) => {
    const item = menuItems.find((i) => i.id === Number(id));
    return total + (item?.price || 0) * qty;
  }, 0);

  const cartItemsCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  const handleOrder = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Order placed successfully! Your food will arrive soon.");
    setIsOrderModalOpen(false);
    setCart({});
    setOrderData({ name: "", phone: "", address: "" });
  };

  const categories = [...new Set(menuItems.map((item) => item.category))];

  return (
    <section id="delivery" className="py-20 md:py-28 bg-muted/30">
      <div className="section-container">
        <div className="text-center mb-16">
          <span className="text-saffron font-medium tracking-wide uppercase text-sm">
            Order Online
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mt-3 mb-4">
            Food Delivery
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Get delicious Bengali food delivered to your doorstep
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Menu */}
          <div className="lg:col-span-2 space-y-8">
            {categories.map((category) => (
              <div key={category}>
                <h3 className="font-serif text-xl font-semibold text-foreground mb-4">
                  {category}
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {menuItems
                    .filter((item) => item.category === category)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="bg-card rounded-xl p-4 shadow-soft border border-border flex items-center justify-between"
                      >
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground">{item.name}</h4>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-lg font-semibold text-primary">
                              ₹{item.price}
                            </span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {item.time}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {cart[item.id] ? (
                            <div className="flex items-center gap-2 bg-primary/10 rounded-full px-2 py-1">
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/80"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-medium w-6 text-center">
                                {cart[item.id]}
                              </span>
                              <button
                                onClick={() => addToCart(item.id)}
                                className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/80"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => addToCart(item.id)}
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              Add
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>

          {/* Cart Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-card rounded-2xl p-6 shadow-medium border border-border">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-saffron/20 flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6 text-saffron" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-semibold">Your Cart</h3>
                  <p className="text-sm text-muted-foreground">
                    {cartItemsCount} items
                  </p>
                </div>
              </div>

              {cartItemsCount > 0 ? (
                <>
                  <div className="space-y-3 max-h-60 overflow-y-auto mb-4">
                    {Object.entries(cart).map(([id, qty]) => {
                      const item = menuItems.find((i) => i.id === Number(id));
                      if (!item) return null;
                      return (
                        <div
                          key={id}
                          className="flex items-center justify-between text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <span className="bg-muted w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium">
                              {qty}
                            </span>
                            <span className="text-foreground">{item.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">
                              ₹{item.price * qty}
                            </span>
                            <button
                              onClick={() => removeFromCart(Number(id))}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="border-t border-border pt-4 mb-4">
                    <div className="flex items-center justify-between text-lg font-semibold">
                      <span>Total</span>
                      <span className="text-primary">₹{cartTotal}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Free delivery within Garhbeta
                    </p>
                  </div>

                  <Button
                    variant="delivery"
                    className="w-full"
                    size="lg"
                    onClick={() => setIsOrderModalOpen(true)}
                  >
                    <Bike className="w-4 h-4 mr-2" />
                    Place Order
                  </Button>
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>Your cart is empty</p>
                  <p className="text-sm">Add items to get started</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Order Modal */}
      <Dialog open={isOrderModalOpen} onOpenChange={setIsOrderModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              Complete Your Order
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleOrder} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="deliveryName">Your Name</Label>
              <Input
                id="deliveryName"
                value={orderData.name}
                onChange={(e) => setOrderData({ ...orderData, name: e.target.value })}
                required
                placeholder="Enter your name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deliveryPhone">Phone Number</Label>
              <Input
                id="deliveryPhone"
                type="tel"
                value={orderData.phone}
                onChange={(e) => setOrderData({ ...orderData, phone: e.target.value })}
                required
                placeholder="+91 XXXXX XXXXX"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Delivery Address</Label>
              <Textarea
                id="address"
                value={orderData.address}
                onChange={(e) => setOrderData({ ...orderData, address: e.target.value })}
                required
                placeholder="Enter your full address in Garhbeta"
                rows={3}
              />
            </div>

            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Order Total</span>
                <span className="text-xl font-bold text-primary">₹{cartTotal}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Cash on Delivery
              </p>
            </div>

            <Button type="submit" variant="delivery" className="w-full" size="lg">
              <Bike className="w-4 h-4 mr-2" />
              Confirm Order
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default FoodDeliverySection;
