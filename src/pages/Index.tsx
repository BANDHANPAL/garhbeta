import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import AboutGarhbetaSection from "@/components/AboutGarhbetaSection";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <AboutGarhbetaSection />
      </main>
    </div>
  );
};

export default Index;
