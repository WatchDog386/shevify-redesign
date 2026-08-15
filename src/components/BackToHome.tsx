import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

const BackToHome = () => {
  return (
    <div className="sticky top-0 z-40 flex items-center bg-[#0d0b0b] px-4 py-3 md:hidden">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 transition-colors hover:text-white"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
};

export default BackToHome;
