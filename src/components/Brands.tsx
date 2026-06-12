import { Link } from "react-router-dom";

const brands = ["Rhode", "Fly", "Essence", "Dena", "Gordons", "Sephora", "Gorilla", "Deloitte"];

const versionBannerImage = "https://images.unsplash.com/photo-1542204165-65bf26472b9b?q=80&w=1200&auto=format&fit=crop";

const Brands = () => (
  <section className="relative overflow-hidden bg-[#dfe1e3] py-14 font-sans md:py-20">
    <div className="relative z-10 overflow-hidden bg-gradient-to-br from-white via-white to-[#121212]/5 py-24 px-6 md:py-32">
      
      {/* Background graphic elements matching the first image */}
      <div className="absolute inset-0 pointer-events-none flex justify-center items-center overflow-hidden">
        {/* Soft center red glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/4 -translate-y-1/2 w-[550px] h-[550px] bg-[#fb5041]/[0.05] blur-[120px] rounded-full" />
      </div>

      <div className="max-w-[1240px] mx-auto relative z-10 grid items-center gap-12 lg:grid-cols-[1fr_1.2fr]">
        
        {/* Left Content */}
        <div className="space-y-6 lg:pr-10">
          <div className="flex items-center gap-2 font-bold text-[#fb5041] text-[13px] tracking-widest uppercase">
            Why Grow With Postpidia?
          </div>

          <h2 className="text-[3rem] font-light leading-[1.05] md:text-[4rem] text-zinc-900 tracking-tight">
            Creators love us<br />for <span className="font-semibold text-[#fb5041]">reliability<br/>and results.</span>
          </h2>

          <p className="text-[1.05rem] leading-relaxed text-zinc-600">
            Editing is the most time-consuming part of the process. By handing the "grunt work" to POSTPIDIA, you free up dozens of hours each month to focus on what you love: brainstorming, filming, and connecting with your audience.
          </p>
          
          <div className="text-[1.05rem] leading-relaxed text-zinc-600">
            We make creativity effortless, reliable, and impactful for every creator.
            <ul className="mt-4 space-y-2">
              <li className="flex items-center gap-2"><span className="text-[#fb5041] font-bold">+</span> Professional polish that pops</li>
              <li className="flex items-center gap-2"><span className="text-[#fb5041] font-bold">+</span> Predictable pricing, zero surprises</li>
              <li className="flex items-center gap-2"><span className="text-[#fb5041] font-bold">+</span> Scalability on autopilot</li>
            </ul>
          </div>

          <Link
            to="/pricing"
            className="mt-4 inline-flex items-center justify-center rounded-[4px] bg-[#fb5041] px-8 py-3.5 text-[1rem] font-bold text-white shadow-md transition-all hover:bg-[#e64031]"
          >
            Get Started
          </Link>
        </div>

        {/* Right Image + Number */}
        <div className="relative flex justify-center lg:justify-end mt-12 lg:mt-0">
          <div className="relative w-full max-w-[640px] border border-gray-300 bg-white p-[2px] z-10 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] lg:mr-16">
            <img
              src={versionBannerImage}
              alt="Video editing workspace"
              className="block aspect-[16/10] w-full border border-black/5 object-cover"
            />
          </div>
          
          <span
            className="pointer-events-none absolute right-[-10%] sm:right-[5%] lg:-right-12 top-1/2 -translate-y-[45%] text-[20rem] md:text-[26rem] lg:text-[300px] font-black leading-none tracking-tighter text-transparent z-20"
            style={{ 
              background: "linear-gradient(145deg, #ff7e60 15%, #fa3a24 95%)", 
              WebkitBackgroundClip: "text",
              filter: "drop-shadow(8px 12px 24px rgba(251,80,65,0.3))"
            }}
          >
            S
          </span>
        </div>

      </div>
    </div>
  </section>
);

export default Brands;
