import { Button } from "./ui/button";
import { MapPin } from "lucide-react";
import heroImage from "@/assets/gongoni.webp";
import { Link } from "react-router-dom";
import NotificationSection from "./NotificationSection";

const HeroSection = () => {
  return (
    <section className="relative min-h-[92vh] md:min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${heroImage})`,
          backgroundPosition: "center 42%",
          filter: "contrast(1.08) saturate(1.08)",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/15 to-black/30" />
      </div>

      {/* Content */}
      <div className="relative z-10 section-container text-primary-foreground pt-20 md:pt-24 pb-10">
        <div className="grid lg:grid-cols-[1fr_360px] gap-6 md:gap-8 items-center">
          <div className="max-w-4xl mx-auto lg:mx-0 space-y-6 animate-fade-up text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-2 text-primary-foreground/90">
              <MapPin className="w-5 h-5" />
              <span className="text-sm md:text-base font-medium tracking-wide uppercase">
                Paschim Medinipur, West Bengal
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-bold leading-tight">
              <span className="bg-gradient-to-r from-amber-200 via-yellow-100 to-orange-200 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(255,170,0,0.45)]">
                Welcome to
              </span>{" "}
              <span className="block mt-2 bg-gradient-to-r from-emerald-200 via-cyan-200 to-blue-200 bg-clip-text text-transparent drop-shadow-[0_3px_14px_rgba(80,180,255,0.45)]">
                Garhbeta
              </span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-primary-foreground/90 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Check live bus timings for routes connected to Garhbeta.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center lg:items-start justify-center lg:justify-start gap-3 sm:gap-4 pt-2 sm:pt-4">
              <Button variant="hero" size="xl" asChild className="w-full sm:w-auto">
                <Link to="/bustimetable">Bus Timetable</Link>
              </Button>
              <Button variant="heroOutline" size="xl" asChild className="w-full sm:w-auto">
                <Link to="/traintimetable">Train Timetable</Link>
              </Button>
            </div>
          </div>
          <div className="lg:justify-self-end w-full max-w-md">
            <NotificationSection />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
