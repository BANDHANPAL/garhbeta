import { Star, Clock, MapPin } from "lucide-react";
import { Button } from "./ui/button";

const foodStalls = [
  {
    id: 1,
    name: "Shilabati Dhaba",
    specialty: "Authentic Bengali Thali",
    rating: 4.8,
    timing: "7 AM - 10 PM",
    location: "Near Railway Station",
    popular: ["Fish Curry", "Luchi", "Mishti Doi"],
  },
  {
    id: 2,
    name: "Gangani View Restaurant",
    specialty: "River-side Dining",
    rating: 4.6,
    timing: "8 AM - 9 PM",
    location: "Gangani Road",
    popular: ["Chicken Kosha", "Biryani", "Rasgulla"],
  },
  {
    id: 3,
    name: "Maa Durga Fast Food",
    specialty: "Quick Bites & Snacks",
    rating: 4.5,
    timing: "6 AM - 11 PM",
    location: "Main Market",
    popular: ["Puchka", "Jhalmuri", "Singara"],
  },
  {
    id: 4,
    name: "Royal Bengal Kitchen",
    specialty: "Traditional Sweets",
    rating: 4.9,
    timing: "9 AM - 8 PM",
    location: "Station Road",
    popular: ["Sandesh", "Chomchom", "Langcha"],
  },
  {
    id: 5,
    name: "Riverside Tea Stall",
    specialty: "Tea & Snacks",
    rating: 4.4,
    timing: "5 AM - 10 PM",
    location: "Near Shilabati Ghat",
    popular: ["Chai", "Pakora", "Samosa"],
  },
  {
    id: 6,
    name: "Annapurna Bhojanalaya",
    specialty: "Pure Vegetarian",
    rating: 4.7,
    timing: "7 AM - 9 PM",
    location: "Temple Road",
    popular: ["Dal Bhaat", "Cholar Dal", "Payesh"],
  },
];

const FoodStallsSection = () => {
  return (
    <section id="food-stalls" className="py-20 md:py-28 bg-background">
      <div className="section-container">
        <div className="text-center mb-16 animate-fade-up">
          <span className="text-primary font-medium tracking-wide uppercase text-sm">
            Taste of Bengal
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mt-3 mb-4">
            Famous Food Stalls
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Savor the authentic flavors of Bengali cuisine at our beloved local eateries
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {foodStalls.map((stall, index) => (
            <div
              key={stall.id}
              className="group card-gradient rounded-xl p-6 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 border border-border"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                    {stall.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {stall.specialty}
                  </p>
                </div>
                <div className="flex items-center gap-1 bg-accent/20 px-2 py-1 rounded-full">
                  <Star className="w-4 h-4 fill-accent text-accent" />
                  <span className="text-sm font-medium text-accent-foreground">
                    {stall.rating}
                  </span>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>{stall.timing}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>{stall.location}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {stall.popular.map((item) => (
                  <span
                    key={item}
                    className="text-xs bg-muted px-2 py-1 rounded-full text-muted-foreground"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <Button variant="accent" size="sm" className="w-full">
                Order Food
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FoodStallsSection;
