import { MapPin } from "lucide-react";
import { Button } from "./ui/button";
import { Link } from "react-router-dom";

const Header = () => {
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

          <div className="flex items-center gap-2">
            <Link to="/food">
              <Button variant="default" size="sm">
                Order Food
              </Button>
            </Link>
            <Link to="/bustimetable">
              <Button variant="default" size="sm">
                Bus Timetable
              </Button>
            </Link>
            <Link to="/traintimetable">
              <Button variant="default" size="sm">
                Train Timetable
              </Button>
            </Link>
            <Link to="/admin">
              <Button variant="outline" size="sm">
                Admin
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
