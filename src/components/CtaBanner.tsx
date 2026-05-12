import { motion } from "framer-motion";
import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

const CtaBanner = () => {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim()) {
      return;
    }

    navigate("/login?mode=signup", { state: { email: email.trim() } });
  };

  return (
    <section className="relative hidden min-h-[200px] items-center justify-center overflow-hidden px-3 py-5 sm:px-6 md:flex md:min-h-[250px] md:px-4 md:py-7 lg:px-8">
      <img
        src="/cta.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
        loading="lazy"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(223,225,227,0.1)_0%,rgba(223,225,227,0.06)_100%)] dark:bg-[linear-gradient(180deg,rgba(0,0,0,0.18)_0%,rgba(0,0,0,0.32)_100%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-5 md:gap-8 md:flex-row md:items-stretch">
        <div className="flex h-full w-full max-w-xl flex-1 translate-y-5 md:translate-y-7 flex-col justify-center space-y-4 md:space-y-6 text-left md:min-h-[180px] md:translate-y-10">
          <h2 className="text-lg sm:text-xl md:text-3xl font-light tracking-tight text-white lg:text-4xl">
            Sign up and be part of Shevify membership team
          </h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3 md:gap-6">
            <div className="flex flex-col gap-2 md:gap-4 sm:flex-row sm:items-stretch">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email address*"
                required
                className="h-10 md:h-12 flex-1 rounded border border-white/10 bg-[#1a1c1e] px-3 md:px-4 text-sm md:text-base text-white transition-colors placeholder:text-gray-500 focus:border-[#ef4444] focus:outline-none"
              />
              <button
                type="submit"
                className="moveco-lift-hover inline-flex h-10 md:h-12 items-center justify-center whitespace-nowrap rounded-full bg-[#ef4444] px-5 md:px-8 text-xs md:text-sm font-bold text-white transition-colors hover:bg-[#dc2626]"
              >
                Subscribe Now
              </button>
            </div>
          </form>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 22, y: 10 }}
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative flex h-full w-full flex-1 items-end justify-center self-stretch md:justify-end"
        >
          <div className="relative h-[110px] w-full max-w-[200px] overflow-visible md:h-[190px] md:max-w-[320px] lg:h-[290px] lg:max-w-[540px]">
            <img
              src="/laptop2.png"
              alt="Shevify workspace"
              className="pointer-events-none absolute -bottom-3 md:-bottom-6 right-0 z-10 h-[104%] w-auto max-w-none object-contain object-bottom drop-shadow-2xl md:-bottom-10 lg:h-[118%]"
              loading="lazy"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CtaBanner;
