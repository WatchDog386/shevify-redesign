import Navbar from "@/components/Navbar";
import Pricing from "@/components/Pricing";
import Footer from "@/components/Footer";

const PricingPage = () => {
  return (
    <div className="min-h-screen bg-[#111111] transition-colors">
      <Navbar />
      <main className="relative w-full overflow-x-clip">
        <Pricing />
      </main>
      <Footer />
    </div>
  );
};

export default PricingPage;
