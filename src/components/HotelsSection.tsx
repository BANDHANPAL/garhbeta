import { useState } from "react";
import { Star, Wifi, Car, Coffee, Users, Bed, Check } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { toast } from "sonner";
import { bookingsAPI } from "@/lib/bookingsAPI";

const hotels = [
  {
    id: 1,
    name: "Shilabati River View Hotel",
    rating: 4.5,
    price: 2500,
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
    amenities: ["wifi", "parking", "breakfast", "ac"],
    rooms: 24,
    description: "Beautiful riverside property with stunning views of Shilabati",
  },
  {
    id: 2,
    name: "Hotel Gangani Palace",
    rating: 4.3,
    price: 1800,
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800",
    amenities: ["wifi", "parking", "restaurant"],
    rooms: 18,
    description: "Comfortable stay near the famous Gangani canyon",
  },
  {
    id: 3,
    name: "Bengal Heritage Lodge",
    rating: 4.7,
    price: 3200,
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800",
    amenities: ["wifi", "parking", "breakfast", "ac", "pool"],
    rooms: 32,
    description: "Premium heritage-style accommodation with modern amenities",
  },
  {
    id: 4,
    name: "Tourist Rest House",
    rating: 4.0,
    price: 1200,
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800",
    amenities: ["wifi", "parking"],
    rooms: 12,
    description: "Budget-friendly option for travelers",
  },
];

const amenityIcons: Record<string, React.ReactNode> = {
  wifi: <Wifi className="w-4 h-4" />,
  parking: <Car className="w-4 h-4" />,
  breakfast: <Coffee className="w-4 h-4" />,
  ac: <span className="text-xs font-medium">AC</span>,
  pool: <span className="text-xs font-medium">🏊</span>,
  restaurant: <span className="text-xs font-medium">🍽️</span>,
};

const HotelsSection = () => {
  const [selectedHotel, setSelectedHotel] = useState<typeof hotels[0] | null>(null);
  const [bookingData, setBookingData] = useState({
    name: "",
    phone: "",
    checkIn: "",
    checkOut: "",
    guests: "2",
  });

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedHotel || !bookingData.name || !bookingData.phone || !bookingData.checkIn || !bookingData.checkOut) {
      toast.error("Please fill in all fields");
      return;
    }

    const success = await bookingsAPI.create({
      hotelId: selectedHotel.id,
      hotelName: selectedHotel.name,
      guestName: bookingData.name,
      phone: bookingData.phone,
      checkIn: bookingData.checkIn,
      checkOut: bookingData.checkOut,
      guests: parseInt(bookingData.guests),
    });

    if (success) {
      toast.success(`Booking confirmed for ${selectedHotel?.name}! Check your email for confirmation.`);
      setSelectedHotel(null);
      setBookingData({ name: "", phone: "", checkIn: "", checkOut: "", guests: "2" });
    } else {
      toast.error("Failed to book. Please try again or check if the server is running.");
    }
  };

  return (
    <section id="hotels" className="py-20 md:py-28 bg-background">
      <div className="section-container">
        <div className="text-center mb-16">
          <span className="text-forest font-medium tracking-wide uppercase text-sm">
            Stay With Us
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mt-3 mb-4">
            Hotels & Accommodation
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Find the perfect place to rest during your visit to Garhbeta
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {hotels.map((hotel) => (
            <div
              key={hotel.id}
              className="group bg-card rounded-2xl overflow-hidden shadow-soft hover:shadow-medium transition-all duration-300 border border-border"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={hotel.image}
                  alt={hotel.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4 flex items-center gap-1 bg-background/90 backdrop-blur-sm px-3 py-1.5 rounded-full">
                  <Star className="w-4 h-4 fill-accent text-accent" />
                  <span className="text-sm font-semibold">{hotel.rating}</span>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-foreground">
                      {hotel.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {hotel.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 mb-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Bed className="w-4 h-4" />
                    <span>{hotel.rooms} Rooms</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {hotel.amenities.map((amenity) => (
                      <span
                        key={amenity}
                        className="w-8 h-8 rounded-full bg-muted flex items-center justify-center"
                        title={amenity}
                      >
                        {amenityIcons[amenity]}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div>
                    <span className="text-2xl font-bold text-foreground">
                      ₹{hotel.price.toLocaleString()}
                    </span>
                    <span className="text-sm text-muted-foreground"> /night</span>
                  </div>
                  <Button
                    variant="booking"
                    onClick={() => setSelectedHotel(hotel)}
                  >
                    Book Now
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Booking Modal */}
      <Dialog open={!!selectedHotel} onOpenChange={() => setSelectedHotel(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              Book {selectedHotel?.name}
            </DialogTitle>
            <DialogDescription>
              Fill in your details to make a reservation
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleBooking} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={bookingData.name}
                onChange={(e) => setBookingData({ ...bookingData, name: e.target.value })}
                required
                placeholder="Enter your name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={bookingData.phone}
                onChange={(e) => setBookingData({ ...bookingData, phone: e.target.value })}
                required
                placeholder="+91 XXXXX XXXXX"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="checkIn">Check In</Label>
                <Input
                  id="checkIn"
                  type="date"
                  value={bookingData.checkIn}
                  onChange={(e) => setBookingData({ ...bookingData, checkIn: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="checkOut">Check Out</Label>
                <Input
                  id="checkOut"
                  type="date"
                  value={bookingData.checkOut}
                  onChange={(e) => setBookingData({ ...bookingData, checkOut: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="guests">Number of Guests</Label>
              <Input
                id="guests"
                type="number"
                min="1"
                max="10"
                value={bookingData.guests}
                onChange={(e) => setBookingData({ ...bookingData, guests: e.target.value })}
                required
              />
            </div>

            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Price per night</span>
                <span className="font-semibold">₹{selectedHotel?.price.toLocaleString()}</span>
              </div>
            </div>

            <Button type="submit" variant="booking" className="w-full" size="lg">
              <Check className="w-4 h-4 mr-2" />
              Confirm Booking
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default HotelsSection;
