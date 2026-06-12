import Navbar from "@/components/Navbar";
import ScheduleDemoForm from "@/components/ScheduleDemoForm";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import { Reveal } from "@/components/motion/Reveal";

const ScheduleDemoPage = () => {
  return (
    <div className="min-h-screen bg-[#eef2f5] transition-colors dark:bg-[#05070c]">
      <Navbar />
      <main className="pt-20">
        <Reveal>
          <ScheduleDemoForm />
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

export default ScheduleDemoPage;
