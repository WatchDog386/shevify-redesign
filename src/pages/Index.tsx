import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import WhyShevify from "@/components/WhyShevify";
import Services from "@/components/Services";
import HowItWorks from "@/components/HowItWorks";
import VideoShowcasePreview from "@/components/VideoShowcasePreview";
import ScheduleDemoSection from "@/components/ScheduleDemoSection";
import Metrics from "@/components/Metrics";
import HomePricing from "@/components/HomePricing";
import TrustedCreators from "@/components/TrustedCreators";
import FAQ from "@/components/FAQ";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import { Reveal } from "@/components/motion/Reveal";

const Index = () => {
  return (
    <div className="min-h-screen bg-white text-[#161616]">
      <Navbar />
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

        {/* Demo Section */}
        <Reveal delay={0.08}>
          <ScheduleDemoSection />
        </Reveal>

        {/* Metrics - below schedule demo */}
        <Reveal delay={0.08}>
          <Metrics />
        </Reveal>

        {/* Pricing - Custom card + link to full pricing page */}
        <Reveal delay={0.08}>
          <HomePricing />
        </Reveal>

      </main>

      {/* Trusted creators - Above FAQ */}
      <Reveal delay={0.08}>
        <TrustedCreators />
      </Reveal>

      {/* FAQs - Above Footer */}
      <Reveal delay={0.08}>
        <FAQ />
      </Reveal>

      {/* CTA Banner (moved above Footer) */}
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
