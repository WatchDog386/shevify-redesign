import { motion } from "framer-motion";

const brands = [
  { id: "brand-1", name: "Rhode" },
  { id: "brand-2", name: "Fly" },
  { id: "brand-3", name: "Essence" },
  { id: "brand-4", name: "Dena" },
  { id: "brand-5", name: "Gordons" },
  { id: "brand-6", name: "Sephora" },
  { id: "brand-7", name: "Gorilla" },
  { id: "brand-8", name: "Deloitte" },
];

const TrustedBrands = () => {
  return (
    <section className="relative overflow-hidden bg-[#dfe1e3] py-12 md:py-16 lg:py-20 font-sans">
      <div className="relative z-10 mx-auto w-full max-w-[1460px] px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="flex flex-col items-center justify-center text-center mb-12 md:mb-16"
        >
          <h3 className="mb-3 text-sm font-bold uppercase tracking-widest text-gray-600 md:text-base">
            Trusted By Global Brands
          </h3>
          <p className="max-w-[600px] text-lg font-medium text-gray-800 md:text-xl">
            Partnering with industry leaders to deliver exceptional video content
          </p>
        </motion.div>

        {/* Brand Logos Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, staggerChildren: 0.08 }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 md:gap-8 items-center justify-center"
        >
          {brands.map((brand, index) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.4,
                delay: index * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex items-center justify-center rounded-lg border border-black/10 bg-white/50 p-4 backdrop-blur-sm transition-all hover:bg-white/70 hover:shadow-md"
            >
              <span className="text-base font-bold text-gray-700 md:text-lg">
                {brand.name}
              </span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default TrustedBrands;
