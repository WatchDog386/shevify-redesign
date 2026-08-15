import Navbar from "@/components/Navbar";
import Pricing from "@/components/Pricing";
import Footer from "@/components/Footer";

const PricingPage = () => {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#111111] transition-colors">
      <div className="hidden md:block">
        <Navbar />
      </div>
      <main className="relative w-full overflow-x-clip">
        <Pricing />
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
    </div>
  );
};

export default PricingPage;
