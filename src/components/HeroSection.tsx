import { Button } from "./ui/button";
import { MapPin, ArrowDown } from "lucide-react";
import heroImage from "@/assets/hero-garbeta.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 hero-gradient" />
      </div>

      {/* Content */}
      <div className="relative z-10 section-container text-center text-primary-foreground pt-20">
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
          <div className="flex items-center justify-center gap-2 text-primary-foreground/90">
            <MapPin className="w-5 h-5" />
            <span className="text-sm md:text-base font-medium tracking-wide uppercase">
              Paschim Medinipur, West Bengal
            </span>
          </div>

          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold leading-tight">
            Welcome to{" "}
            <span className="block mt-2">Garhbeta</span>
          </h1>

          <p className="text-lg md:text-xl text-primary-foreground/90 max-w-2xl mx-auto leading-relaxed">
            Discover the charm of this beautiful Bengal town on the banks of the Shilabati River. 
            Explore local food, shops, hotels, and the famous Gangani - Grand Canyon of Bengal.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button variant="hero" size="xl" asChild>
              <a href="#hotels">Book Your Stay</a>
            </Button>
            <Button variant="heroOutline" size="xl" asChild>
              <a href="#food-stalls">Explore Food</a>
            </Button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <a href="#food-stalls" className="text-primary-foreground/70 hover:text-primary-foreground transition-colors">
            <ArrowDown className="w-8 h-8" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
