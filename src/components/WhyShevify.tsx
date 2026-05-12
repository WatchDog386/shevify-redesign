import { Link } from "react-router-dom";

const WhyPostpidia = () => {
  return (
    <section id="why" className="relative flex min-h-[90vh] flex-col justify-center overflow-x-hidden py-10 sm:py-16 md:py-24 lg:py-32 transition-colors bg-[#dfe1e3] dark:bg-black md:overflow-visible">
      {/* Hero-style dark overlay for dark mode */}
      <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
        <div className="hidden dark:block absolute inset-0 bg-black/45" />
      </div>
      <div className="relative z-10">
      {/* Background decoration matching AnyDesk layout - very faint radial pink/orange on right */}
      <div className="absolute top-1/2 right-0 h-[800px] w-[800px] -translate-y-1/2 translate-x-1/4 rounded-full bg-[#fb5041]/[0.03] blur-[100px] pointer-events-none dark:bg-[#fb5041]/[0.09] md:h-[1200px] md:w-[1200px]"></div>

      <div className="w-full max-w-[1240px] mx-auto px-3 sm:px-4 md:px-6">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 sm:gap-12 lg:gap-10 xl:gap-16">
          
          {/* Left Column - Text Content */}
          <div className="w-full lg:w-[48%] flex flex-col items-start xl:pr-10">
            <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-4">
              <span className="text-[#f05041] font-bold text-[11px] sm:text-[13px] tracking-widest uppercase">Why Grow With Postpidia?</span>
            </div>

            <h2 className="mb-4 sm:mb-6 text-[2rem] sm:text-[2.5rem] md:text-[3.5rem] lg:text-[4rem] font-light leading-[1.05] tracking-tight text-[#222] dark:text-[#eef2ff]">
              Creators love us<br/>for <span className="text-[#f05041] font-bold">reliability<br/>and results.</span>
            </h2>

            <p className="mb-4 sm:mb-6 text-[14px] sm:text-[15px] md:text-[17px] leading-[1.7] text-gray-600 dark:text-[#b4bdd1]">
              Editing is the most time-consuming part of the process. By handing the "grunt work" to POSTPIDIA, you free up dozens of hours each month to focus on what you love: brainstorming, filming, and connecting with your audience.
            </p>

            <div className="mb-8 sm:mb-10 w-full text-[14px] sm:text-[15px] md:text-[17px] leading-[1.7] text-gray-600 dark:text-[#b4bdd1]">
              We make creativity effortless, reliable, and impactful for every creator.
              <ul className="mt-3 sm:mt-4 space-y-1.5 sm:space-y-2">
                <li className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-[#f05041] font-bold">+</span> Professional polish that pops
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#f05041] font-bold">+</span> Predictable pricing, zero surprises
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#f05041] font-bold">+</span> Scalability on autopilot
                </li>
              </ul>
            </div>

            <Link
              to="/pricing"
              className="inline-block bg-[#f05041] hover:bg-[#d64134] text-white font-bold py-2.5 px-6 sm:py-3.5 sm:px-8 rounded flex items-center justify-center transition-colors shadow-sm text-sm sm:text-base"
            >
              Get Started
            </Link>
          </div>

          {/* Right Column - Image & Graphic */}
          <div className="w-full lg:w-[50%] relative mt-10 sm:mt-16 md:mt-24 lg:mt-0 flex justify-center">
            {/* The massive background letter component matching AnyDesk's "9" */}
            <div className="absolute -right-2 sm:-right-4 md:-right-10 lg:-right-20 top-1/2 -translate-y-1/2 translate-y-[20px] z-20 pointer-events-none select-none drop-shadow-xl">
              <span 
                className="text-[120px] sm:text-[180px] md:text-[240px] lg:text-[340px] xl:text-[420px] leading-[0.8] font-black block"
                style={{
                  color: 'transparent',
                  backgroundImage: 'linear-gradient(135deg, #ff7e60 0%, #fa3a24 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  filter: 'drop-shadow(0px 20px 30px rgba(240, 80, 65, 0.3))'
                }}
              >
                S
              </span>
            </div>

            <div className="relative z-10 mx-auto w-full max-w-[420px] sm:max-w-[540px] md:max-w-[640px] border border-gray-300 bg-white p-[2px] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] transition-colors dark:border-[#2b3449] dark:bg-[#11192b]">
              <img 
                src="https://images.unsplash.com/photo-1542204165-65bf26472b9b?q=80&w=1200&auto=format&fit=crop" 
                alt="Video editing workspace" 
                className="w-full h-auto object-cover block border border-black/5 aspect-[16/10]"
              />
            </div>
          </div>

        </div>
      </div>
      </div>
    </section>
  );
};

export default WhyPostpidia;