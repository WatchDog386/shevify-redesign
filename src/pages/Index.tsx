import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import SoftwareShowcase from "@/components/SoftwareShowcase";
import PhotoEditingShowcase from "@/components/PhotoEditingShowcase";
import VideoLearningShowcase from "@/components/VideoLearningShowcase";
import WhyShevify from "@/components/WhyShevify";
import Services from "@/components/Services";
import HowItWorks from "@/components/HowItWorks";
import VideoShowcasePreview from "@/components/VideoShowcasePreview";
import GoodsHero from "@/components/GoodsHero";
import Careers from "@/components/Careers";
import ScheduleDemoSection from "@/components/ScheduleDemoSection";
import Metrics from "@/components/Metrics";
import HomePricing from "@/components/HomePricing";
import TrustedCreators from "@/components/TrustedCreators";
import FAQ from "@/components/FAQ";
import CtaBanner from "@/components/CtaBanner";
import ProjectBanner from "@/components/ProjectBanner";
import Footer from "@/components/Footer";
import Testimonials from "@/components/Testimonials";
import { Reveal } from "@/components/motion/Reveal";

const Index = () => {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-white text-[#161616]">
      <Navbar />
      <main>
        {/* Hero - Page load animation */}
        <Hero />

        {/* Video Editing Software Showcase */}
        <Reveal delay={0.08}>
          <SoftwareShowcase />
        </Reveal>

        {/* Why Section */}
        <Reveal delay={0.08}>
          <WhyShevify />
        </Reveal>

        {/* How It Works */}
        <Reveal delay={0.08}>
          <HowItWorks />
        </Reveal>

        {/* Our Services */}
        <Reveal delay={0.08}>
          <Services />
        </Reveal>

        {/* Portfolio Preview */}
        <Reveal delay={0.08}>
          <VideoShowcasePreview />
        </Reveal>

        {/* Photo Editing For E-Commerce */}
        <Reveal delay={0.08}>
          <PhotoEditingShowcase />
        </Reveal>

        {/* Learn How To Make Videos That Sell */}
        <Reveal delay={0.08}>
          <VideoLearningShowcase />
        </Reveal>

        {/* Shevify Goods - Hero only */}
        <Reveal delay={0.08}>
          <GoodsHero />
        </Reveal>

        {/* Careers */}
        <Reveal delay={0.08}>
          <Careers />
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

      {/* Testimonials */}
      <Reveal delay={0.08}>
        <Testimonials />
      </Reveal>

      {/* FAQs - Above Footer */}
      <Reveal delay={0.08}>
        <FAQ />
      </Reveal>

      {/* CTA Banner (moved above Footer) */}
      <ProjectBanner />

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
