import { motion } from "framer-motion";

const SoftwareShowcase = () => {
  return (
    <section
      className="relative overflow-hidden py-3 md:py-8"
      style={{
        background:
          "radial-gradient(circle at center, #151515 0%, #000000 80%)",
      }}
    >
      {/* Dot grid background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(#1a1a1a 1.5px, transparent 1.5px)",
          backgroundSize: "14px 14px",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1220px] px-4 md:px-6">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-2 text-center md:mb-6 md:text-left"
        >
          <div className="h5 mb-1 text-[12px] font-medium text-white md:text-[20px]">
            WE USE THE LATEST
          </div>
          <h2 className="text-[18px] font-semibold uppercase leading-tight text-white md:text-[40px]">
            Video Editing Software
          </h2>
        </motion.div>

        {/* Content row: desktop-style 3 columns. Mobile keeps same layout but height-clipped */}
        <div className="relative grid h-[120px] grid-cols-3 gap-2 overflow-hidden md:h-auto md:grid-cols-12 md:items-center md:gap-6 md:overflow-visible">
          {/* Left: software banner image */}
          <div className="relative md:col-span-4">
            <div className="md:scale-110">
              <motion.img
                src="/software.png"
                alt="Video editing software"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="h-[104px] w-full self-center object-cover md:h-auto md:w-full"
              />
            </div>

            {/* Decorative white dot matrix below the software banner — desktop only */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="absolute -z-10 bottom-[-18px] right-[-32px] hidden h-[114px] w-[50%] md:block"
              style={{
                backgroundImage: "radial-gradient(#ffffff 2px, transparent 2px)",
                backgroundSize: "20px 20px",
              }}
            />
          </div>

          {/* Center: person image — clipped top on mobile, full on desktop */}
          <div className="md:col-span-4 md:flex md:items-center">
            <motion.img
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              src="/back.png"
              alt="Video Editor"
              className="h-full w-full object-cover object-top md:mx-auto md:h-auto md:max-h-[420px] md:w-full md:object-contain md:-mb-[3cm] md:drop-shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
            />
          </div>

          {/* Right: software2 image */}
          <div className="md:col-span-4">
            <div className="md:scale-110">
              <motion.img
                src="/softwares2.png"
                alt="Video editing software"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="h-[104px] w-full self-center object-cover md:h-auto md:w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SoftwareShowcase;