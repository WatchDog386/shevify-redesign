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

<div className="flex flex-wrap gap-5 md:flex-nowrap md:gap-7">
            <a
              href="https://wa.me/message/N2AWPSN2IGVNF1"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-[84px] flex-col items-center gap-2 text-center md:w-[95px]"
            >
              <span className="flex h-12 w-12 items-center justify-center md:h-14 md:w-14">
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6 fill-[#25d366] transition-transform duration-300 group-hover:scale-110 md:h-7 md:w-7"
                  aria-hidden="true"
                >
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.29z" />
                </svg>
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[1px] text-[#111111] transition-colors duration-300 group-hover:text-[#25d366] md:text-[11px]">
                WhatsApp
              </span>
            </a>

            <a
              href="mailto:support@shevify.com"
              className="group flex w-[84px] flex-col items-center gap-2 text-center md:w-[95px]"
            >
              <span className="flex h-12 w-12 items-center justify-center md:h-14 md:w-14">
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6 fill-[#1fc341] transition-transform duration-300 group-hover:scale-110 md:h-7 md:w-7"
                  aria-hidden="true"
                >
                  <path d="M20 4H4c-1.99 0-2 .9-2 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                </svg>
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[1px] text-[#111111] transition-colors duration-300 group-hover:text-[#1fc341] md:text-[11px]">
                Email
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectBanner;