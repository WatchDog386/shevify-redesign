import { motion } from "framer-motion";

const SoftwareShowcase = () => {
  return (
    <section
      className="relative overflow-hidden py-5 md:py-8"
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
          className="mb-4 md:mb-6"
        >
          <div className="h5 mb-1 text-[14px] font-medium text-white md:text-[20px]">
            WE USE THE LATEST
          </div>
          <h2 className="text-[24px] font-semibold uppercase leading-tight text-white md:text-[40px]">
            Video Editing Software
          </h2>
        </motion.div>

        {/* Content row: wide software banner (8/12) + person (4/12) */}
        <div className="grid gap-3 md:grid-cols-12 md:gap-0">
          {/* Left: software banner image */}
          <div className="relative md:col-span-8">
            <div className="w-full md:w-[85%]">
              <motion.img
                src="/software.png"
                alt="Video editing software"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="w-full"
              />
            </div>

            {/* Decorative white dot matrix below the software banner */}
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

          {/* Right: person image (pulled up, reduced height) */}
          <div className="-mt-24 md:col-span-4 md:flex md:items-start md:-mt-[220px]">
            <motion.img
              initial={{ scale: 0.5, opacity: 0.4 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 5, ease: "easeInOut" }}
              src="/back.png"
              alt="Video Editor"
              className="mx-auto w-[62%] object-contain drop-shadow-[-20px_20px_30px_rgba(0,0,0,0.9)] md:ml-auto md:translate-y-[160px] md:w-[75%]"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default SoftwareShowcase;