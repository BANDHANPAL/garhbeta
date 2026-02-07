import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import FoodStallsSection from "@/components/FoodStallsSection";
import ShopsSection from "@/components/ShopsSection";
import HotelsSection from "@/components/HotelsSection";
import FoodDeliverySection from "@/components/FoodDeliverySection";
import EnquirySection from "@/components/EnquirySection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <FoodStallsSection />
        <ShopsSection />
        <HotelsSection />
        <FoodDeliverySection />
        <EnquirySection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
