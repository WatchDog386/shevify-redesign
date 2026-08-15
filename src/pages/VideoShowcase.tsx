import Navbar from "@/components/Navbar";
import BackToHome from "@/components/BackToHome";
import Footer from "@/components/Footer";

const VideoShowcasePage = () => {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-white dark:bg-[#05070c] transition-colors">
      <div className="hidden md:block">
        <Navbar />
      </div>
      <BackToHome />
      <main>
        <div className="container mx-auto px-4 py-20">
          <h1 className="text-4xl font-bold mb-8">Portfolio</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Video showcase gallery coming soon.
          </p>
        </div>
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
    </div>
  );
};

export default VideoShowcasePage;
