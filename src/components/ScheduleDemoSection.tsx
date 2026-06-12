import { motion } from "framer-motion";

const demoSteps = [
	{
		id: "tour-platform",
		titleStart: "Tour ",
		titleHighlight: "the platform",
		titleHighlightClass: "text-[#111111]",
		description:
			"We walk you through the platform and map the best services for your goals.",
	},
	{
		id: "get-answers",
		titleStart: "Get ",
		titleHighlight: "answers",
		titleHighlightClass: "text-[#111111]",
		description:
			"Get clear answers on workflow, timelines, and how to maximize results.",
	},
	{
		id: "choose-plan",
		titleStart: "Choose ",
		titleHighlight: "the right plan",
		titleHighlightClass: "text-[#111111]",
		description:
			"Pick a plan that fits your brand goals and budget without guesswork.",
	},
];

const ScheduleDemoSection = () => {
	return (
		<section className="relative overflow-hidden bg-[url('/background.png')] bg-cover bg-center bg-no-repeat pb-8 font-sans md:pb-12">
			<div className="relative z-20 mx-auto max-w-[1180px] px-4 md:px-6">
				<motion.div
					initial={{ opacity: 0, y: 22 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, amount: 0.2 }}
					transition={{ duration: 0.45, ease: "easeOut" }}
					className="w-full"
				>
					<h3 className="trusted-display-font text-center text-[2.1rem] font-extrabold leading-[1.03] tracking-tight text-[#111111] md:text-[3.35rem] md:whitespace-nowrap">
						Schedule <span className="text-[#111111]">a demo</span>
					</h3>

					   <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-7 xl:grid-cols-3 xl:gap-8">
						{demoSteps.map((step) => (
							<article key={step.id} className="h-full rounded-2xl border border-black/10 bg-white p-5 md:p-6">
								<h4 className="trusted-display-font text-[1.8rem] font-bold leading-none tracking-tight text-[#111111] md:text-[2.05rem]">
									{step.titleStart}
									<span className={step.titleHighlightClass}>{step.titleHighlight}</span>
								</h4>
								<p className="mt-3 max-w-[34ch] text-[1rem] font-medium leading-[1.5] text-[#111111] md:text-[1.02rem]">
									{step.description}
								</p>
							</article>
						))}
					</div>

					   <div className="mt-6 flex justify-center">
						<a
							href="https://calendly.com/"
							target="_blank"
							rel="noreferrer"
							className="trusted-display-font inline-flex h-[48px] items-center justify-center rounded-full bg-[#18b4de] px-10 text-[1.125rem] font-bold text-[#111111] shadow-[0_10px_24px_rgba(24,180,222,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#12a8d0]"
						>
							Schedule A Demo
						</a>
					</div>
				</motion.div>
			</div>

				{/* Decorative background accent (matches WhyShevify) */}
				<img
					src="/back.png"
					alt=""
					aria-hidden="true"
					className="pointer-events-none absolute bottom-0 left-1/2 z-10 h-[115%] w-[95%] object-contain object-center opacity-90"
					style={{ transform: "translateX(-30%)" }}
				/>
		</section>
	);
};

export default ScheduleDemoSection;
