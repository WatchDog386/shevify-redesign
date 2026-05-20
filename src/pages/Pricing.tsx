import Navbar from "@/components/Navbar";
import Pricing from "@/components/Pricing";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import { Reveal } from "@/components/motion/Reveal";

const PricingPage = () => {
  return (
    <div className="min-h-screen bg-[#dfe1e3] dark:bg-[#05070c] transition-colors">
      <Navbar />
      <main className="relative w-full overflow-x-clip pb-2 pt-36 md:pt-40 lg:pt-44">
        <Reveal className="relative z-10">
          <Pricing />
        </Reveal>
      </main>
      <Reveal delay={0.06}>
        <CtaBanner />
      </Reveal>
      <Reveal delay={0.02}>
        <Footer />
      </Reveal>
    </div>
  );
};

export default PricingPage;
