import { Link } from "react-router-dom";

const ProjectBanner = () => {
  return (
    <section className="bg-[#f2f3f5] font-sans">
      <div className="flex w-full flex-row overflow-hidden">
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
        <div className="relative hidden min-h-[150px] flex-[1.15] items-center md:flex md:min-h-[300px] md:flex-[1.2]">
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
          <h2 className="m-0 mb-1 text-[15px] font-black leading-tight tracking-[-0.5px] text-black md:mb-3 md:text-[32px]">
            HAVE A PROJECT IN MIND
          </h2>
          <p className="m-0 mb-3 max-w-[95%] text-[11px] leading-[1.6] text-[#222222] md:mb-8 md:text-[14px]">
            Schedule a time to chat with us to learn about how we can help you monetize your video
            production business.
          </p>
          <Link
            to="/pricing"
            className="mb-3 w-fit rounded-[25px] bg-[#ef3c3e] px-3 py-1.5 text-[10px] font-bold tracking-[0.5px] text-white transition-colors hover:bg-[#d63335] md:mb-10 md:px-5 md:py-2.5 md:text-[12px]"
          >
            GET STARTED
          </Link>

          <div className="flex flex-wrap gap-1 md:flex-nowrap">
            <Link to="/contact" className="flex h-12 w-12 flex-col items-center justify-center bg-gradient-to-b from-[#141414] to-[#050505] text-center text-white transition-colors hover:from-[#2a2a2a] hover:to-[#0a0a0a] md:h-[95px] md:w-[95px]">
              <svg
                viewBox="0 0 24 24"
                className="mb-1.5 h-4 w-4 fill-[#99a0a5] md:mb-3 md:h-[26px] md:w-[26px]"
                aria-hidden="true"
              >
                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 14h-4v-1h4v1zm0-3h-4v-1h4v1zm-6 3H8v-1h2v1zm0-3H8v-1h2v1zm4-5V3.5L18.5 9H14z" />
              </svg>
              <span className="text-[7px] font-semibold tracking-[0.5px] md:text-[10px]">CONTACT US</span>
            </Link>

            <a href="https://wa.me/message/N2AWPSN2IGVNF1" target="_blank" rel="noopener noreferrer" className="flex h-12 w-12 flex-col items-center justify-center bg-gradient-to-b from-[#141414] to-[#050505] text-center text-white transition-colors hover:from-[#2a2a2a] hover:to-[#0a0a0a] md:h-[95px] md:w-[95px]">
              <svg
                viewBox="0 0 24 24"
                className="mb-1.5 h-4 w-4 fill-[#99a0a5] md:mb-3 md:h-[26px] md:w-[26px]"
                aria-hidden="true"
              >
                <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.68-1.62-.93-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.22 5.11 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35z" />
              </svg>
              <span className="text-[7px] font-semibold tracking-[0.5px] md:text-[10px]">WHATSAPP</span>
            </a>

            <Link to="/contact" className="flex h-12 w-12 flex-col items-center justify-center bg-gradient-to-b from-[#141414] to-[#050505] text-center text-white transition-colors hover:from-[#2a2a2a] hover:to-[#0a0a0a] md:h-[95px] md:w-[95px]">
              <svg
                viewBox="0 0 24 24"
                className="mb-1.5 h-4 w-4 fill-[#99a0a5] md:mb-3 md:h-[26px] md:w-[26px]"
                aria-hidden="true"
              >
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z" />
              </svg>
              <span className="text-[7px] font-semibold tracking-[0.5px] md:text-[10px]">CHAT</span>
            </Link>

            <a href="mailto:support@shevify.com" className="flex h-12 w-12 flex-col items-center justify-center bg-gradient-to-b from-[#141414] to-[#050505] text-center text-white transition-colors hover:from-[#2a2a2a] hover:to-[#0a0a0a] md:h-[95px] md:w-[95px]">
              <svg
                viewBox="0 0 24 24"
                className="mb-1.5 h-4 w-4 fill-[#99a0a5] md:mb-3 md:h-[26px] md:w-[26px]"
                aria-hidden="true"
              >
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
              </svg>
              <span className="text-[7px] font-semibold tracking-[0.5px] md:text-[10px]">EMAIL</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectBanner;