import { motion } from "framer-motion";

const OpeningSplash = () => {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#d9d9d9]"
      style={{ fontFamily: "Raleway, Roboto, Inter, Segoe UI, Arial, sans-serif" }}
    >
      <motion.img
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        src="/favicon.png"
        alt="Shevify"
        className="h-40 w-40 sm:h-56 sm:w-56 md:h-72 md:w-72 object-contain drop-shadow-2xl"
      />
    </motion.div>
  );
};

export default OpeningSplash;