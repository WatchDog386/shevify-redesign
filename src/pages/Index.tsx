import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import WhyShevify from "@/components/WhyShevify";
import HeroServicesBridge from "@/components/HeroServicesBridge";
import Services from "@/components/Services";
import HowItWorks from "@/components/HowItWorks";
import VideoShowcasePreview from "@/components/VideoShowcasePreview";
import Pricing from "@/components/Pricing";
import FAQ from "@/components/FAQ";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import { Reveal } from "@/components/motion/Reveal";

const Index = () => {
  return (
    <div className="min-h-screen bg-transparent dark:bg-[#05070c]">
      <Navbar overlayOnHero />
      <main>
        {/* Hero - Page load animation */}
        <Hero />

        {/* Why Section */}
        <Reveal delay={0.08}>
          <WhyShevify />
        </Reveal>

        {/* Our Services */}
        <Reveal delay={0.08}>
          <Services />
        </Reveal>

        {/* How It Works */}
        <Reveal delay={0.08}>
          <HowItWorks />
        </Reveal>

        {/* Portfolio Preview */}
        <Reveal delay={0.08}>
          <VideoShowcasePreview />
        </Reveal>

        {/* Pricing - Visible on all screen sizes */}
        <Reveal delay={0.08}>
          <Pricing />
        </Reveal>

        {/* FAQs - Mobile only */}
        <div className="md:hidden">
          <Reveal delay={0.08}>
            <FAQ />
          </Reveal>
        </div>

      </main>

      {/* Trusted by Global Brands */}
      <Reveal delay={0.08}>
        <HeroServicesBridge />
      </Reveal>

      {/* CTA Banner */}
      <Reveal delay={0.08}>
        <CtaBanner />
      </Reveal>

      {/* Footer - Scroll reveal */}
      <Reveal delay={0.02}>
        <Footer />
      </Reveal>
    </div>
  );
};

export default Index;
