import { MapPin, Menu } from "lucide-react";
import { Button } from "./ui/button";
import { Link } from "react-router-dom";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";

const Header = () => {
  const navItems = [
    { to: "/food", label: "Order Food", variant: "default" as const },
    { to: "/bustimetable", label: "Bus Timetable", variant: "default" as const },
    { to: "/traintimetable", label: "Train Timetable", variant: "default" as const },
    { to: "/admin", label: "Admin", variant: "outline" as const },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="section-container">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="flex items-center gap-2">
            <MapPin className="w-6 h-6 text-primary" />
            <span className="font-serif text-xl md:text-2xl font-bold text-foreground">
              Garhbeta
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-2">
            {navItems.map((item) => (
              <Link to={item.to} key={item.to}>
                <Button variant={item.variant} size="sm">
                  {item.label}
                </Button>
              </Link>
            ))}
          </div>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-xs">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-3">
                {navItems.map((item) => (
                  <SheetClose asChild key={item.to}>
                    <Link to={item.to} className="block">
                      <Button variant={item.variant} className="w-full justify-start">
                        {item.label}
                      </Button>
                    </Link>
                  </SheetClose>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
