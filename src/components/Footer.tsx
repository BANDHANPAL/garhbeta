import { MapPin, Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-foreground text-primary-foreground py-12">
      <div className="section-container">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <a href="#" className="flex items-center gap-2 mb-4">
              <MapPin className="w-6 h-6" />
              <span className="font-serif text-2xl font-bold">Garhbeta</span>
            </a>
            <p className="text-primary-foreground/70 max-w-md leading-relaxed">
              Discover the beauty of Garhbeta - a charming town on the banks of 
              Shilabati River in Paschim Medinipur, West Bengal. Home to the famous 
              Gangani, the Grand Canyon of Bengal.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-primary-foreground/70">
              <li>
                <a href="#food-stalls" className="hover:text-primary-foreground transition-colors">
                  Food Stalls
                </a>
              </li>
              <li>
                <a href="#shops" className="hover:text-primary-foreground transition-colors">
                  Shop Directory
                </a>
              </li>
              <li>
                <a href="#hotels" className="hover:text-primary-foreground transition-colors">
                  Hotels
                </a>
              </li>
              <li>
                <a href="#delivery" className="hover:text-primary-foreground transition-colors">
                  Food Delivery
                </a>
              </li>
              <li>
                <a href="#enquiry" className="hover:text-primary-foreground transition-colors">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Tourist Attractions */}
          <div>
            <h4 className="font-semibold mb-4">Must Visit</h4>
            <ul className="space-y-2 text-primary-foreground/70">
              <li>Gangani (Grand Canyon)</li>
              <li>Shilabati River Bank</li>
              <li>Garbeta Railway Station</li>
              <li>Local Markets</li>
              <li>Temple Road</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-primary-foreground/60">
              © {new Date().getFullYear()} Garhbeta Tourism. All rights reserved.
            </p>
            <p className="text-sm text-primary-foreground/60 flex items-center gap-1">
              Made with <Heart className="w-4 h-4 text-destructive fill-destructive" /> for Garhbeta
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
