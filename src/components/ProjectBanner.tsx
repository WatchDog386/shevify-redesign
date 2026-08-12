import { Link } from "react-router-dom";

const ProjectBanner = () => {
  return (
    <section className="bg-white font-sans">
      <div className="flex w-full flex-col overflow-hidden bg-white shadow-[0_4px_12px_rgba(0,0,0,0.05)] md:flex-row">
        {/* SVG clip-path definition for slanted slices */}
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <clipPath id="project-split-mask" clipPathUnits="objectBoundingBox">
              <polygon points="0.78 0, 0.76 0, 0.96 1, 0.98 1" />
              <polygon points="0.73 0, 0.30 0, 0.50 1, 0.93 1" />
              <polygon points="0.27 0, 0.00 0, 0.20 1, 0.47 1" />
            </clipPath>
          </defs>
        </svg>

        {/* Left side: image + slashes */}
        <div className="relative flex min-h-[200px] items-center md:min-h-[300px] md:flex-[1.2]">
          <span
            className="absolute left-[14%] top-[10%] bottom-[10%] z-[1] w-[3px] skew-x-[18deg] bg-[#9aa4a8]"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 z-[2] bg-cover bg-center"
            style={{
              backgroundImage: "url('/video.png')",
              clipPath: "url(#project-split-mask)",
              WebkitClipPath: "url(#project-split-mask)",
            }}
          />
        </div>

        {/* Right side: content & actions */}
        <div className="flex flex-1 flex-col justify-center px-6 py-10 md:pr-4 md:pl-0 md:py-[60px]">
          <h2 className="m-0 mb-3 text-[28px] font-black leading-tight tracking-[-0.5px] text-black md:text-[32px]">
            HAVE A PROJECT IN MIND
          </h2>
          <p className="m-0 mb-8 max-w-[95%] text-[15px] leading-[1.6] text-[#222222]">
            Schedule a time to chat with us to learn about how we can help you monetize your video
            production business.
          </p>
          <Link
            to="/schedule-demo"
            className="mb-10 w-fit rounded-[25px] bg-[#ef3c3e] px-7 py-3 text-[13px] font-bold tracking-[0.5px] text-white transition-colors hover:bg-[#d63335]"
          >
            GET STARTED
          </Link>

          <div className="flex gap-1">
            <Link to="/contact" className="flex h-[95px] w-[95px] flex-col items-center justify-center bg-gradient-to-b from-[#141414] to-[#050505] text-center text-white transition-colors hover:from-[#2a2a2a] hover:to-[#0a0a0a]">
              <svg
                viewBox="0 0 24 24"
                className="mb-3 h-[26px] w-[26px] fill-[#99a0a5]"
                aria-hidden="true"
              >
                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 14h-4v-1h4v1zm0-3h-4v-1h4v1zm-6 3H8v-1h2v1zm0-3H8v-1h2v1zm4-5V3.5L18.5 9H14z" />
              </svg>
              <span className="text-[10px] font-semibold tracking-[0.5px]">CONTACT US</span>
            </Link>

            <a href="tel:8665614250" className="flex h-[95px] w-[95px] flex-col items-center justify-center bg-gradient-to-b from-[#141414] to-[#050505] text-center text-white transition-colors hover:from-[#2a2a2a] hover:to-[#0a0a0a]">
              <svg
                viewBox="0 0 24 24"
                className="mb-3 h-[26px] w-[26px] fill-[#99a0a5]"
                aria-hidden="true"
              >
                <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z" />
              </svg>
              <span className="text-[10px] font-semibold tracking-[0.5px]">866-561-4250</span>
            </a>

            <Link to="/contact" className="flex h-[95px] w-[95px] flex-col items-center justify-center bg-gradient-to-b from-[#141414] to-[#050505] text-center text-white transition-colors hover:from-[#2a2a2a] hover:to-[#0a0a0a]">
              <svg
                viewBox="0 0 24 24"
                className="mb-3 h-[26px] w-[26px] fill-[#99a0a5]"
                aria-hidden="true"
              >
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z" />
              </svg>
              <span className="text-[10px] font-semibold tracking-[0.5px]">CHAT</span>
            </Link>

            <a href="mailto:support@shevify.com" className="flex h-[95px] w-[95px] flex-col items-center justify-center bg-gradient-to-b from-[#141414] to-[#050505] text-center text-white transition-colors hover:from-[#2a2a2a] hover:to-[#0a0a0a]">
              <svg
                viewBox="0 0 24 24"
                className="mb-3 h-[26px] w-[26px] fill-[#99a0a5]"
                aria-hidden="true"
              >
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
              </svg>
              <span className="text-[10px] font-semibold tracking-[0.5px]">EMAIL</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectBanner;