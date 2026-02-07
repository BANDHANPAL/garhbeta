import { Store, Phone, MapPin, Clock } from "lucide-react";

const shops = [
  {
    id: 1,
    name: "Sharma General Store",
    category: "Grocery & Daily Essentials",
    phone: "+91 98765 43210",
    location: "Main Bazar, Garhbeta",
    timing: "7 AM - 9 PM",
  },
  {
    id: 2,
    name: "Bengal Saree Emporium",
    category: "Traditional Clothing",
    phone: "+91 98765 43211",
    location: "Station Road",
    timing: "10 AM - 8 PM",
  },
  {
    id: 3,
    name: "Dutta Electronics",
    category: "Electronics & Appliances",
    phone: "+91 98765 43212",
    location: "Market Complex",
    timing: "10 AM - 9 PM",
  },
  {
    id: 4,
    name: "Ghosh Pharmacy",
    category: "Medicines & Healthcare",
    phone: "+91 98765 43213",
    location: "Hospital Road",
    timing: "24 Hours",
  },
  {
    id: 5,
    name: "Mondal Hardware",
    category: "Tools & Construction",
    phone: "+91 98765 43214",
    location: "Industrial Area",
    timing: "8 AM - 7 PM",
  },
  {
    id: 6,
    name: "Rani Fashion House",
    category: "Modern Fashion",
    phone: "+91 98765 43215",
    location: "New Market",
    timing: "11 AM - 8 PM",
  },
  {
    id: 7,
    name: "Basu Book Depot",
    category: "Books & Stationery",
    phone: "+91 98765 43216",
    location: "School Road",
    timing: "9 AM - 7 PM",
  },
  {
    id: 8,
    name: "Green Vegetables Market",
    category: "Fresh Produce",
    phone: "+91 98765 43217",
    location: "Near Railway Station",
    timing: "5 AM - 12 PM",
  },
];

const ShopsSection = () => {
  return (
    <section id="shops" className="py-20 md:py-28 bg-muted/30">
      <div className="section-container">
        <div className="text-center mb-16">
          <span className="text-secondary font-medium tracking-wide uppercase text-sm">
            Local Business
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mt-3 mb-4">
            Shop Directory
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Explore the vibrant marketplace of Garhbeta with trusted local shops
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {shops.map((shop, index) => (
            <div
              key={shop.id}
              className="group bg-card rounded-xl p-5 shadow-soft hover:shadow-medium transition-all duration-300 border border-border hover:border-secondary/30"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center group-hover:bg-secondary/20 transition-colors">
                  <Store className="w-6 h-6 text-secondary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground truncate group-hover:text-secondary transition-colors">
                    {shop.name}
                  </h3>
                  <p className="text-xs text-muted-foreground truncate">
                    {shop.category}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{shop.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{shop.location}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  <span>{shop.timing}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShopsSection;
