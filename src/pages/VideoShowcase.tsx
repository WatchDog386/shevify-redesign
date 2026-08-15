import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const VideoShowcasePage = () => {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-white dark:bg-[#05070c] transition-colors">
      <Navbar />
      <main>
        <div className="container mx-auto px-4 py-20">
          <h1 className="text-4xl font-bold mb-8">Portfolio</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Video showcase gallery coming soon.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default VideoShowcasePage;
