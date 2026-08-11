import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const demoSteps = [
	{
		id: "tour-platform",
		image: "https://i.pinimg.com/736x/02/6c/49/026c493879f6712a90c384d42fe58854.jpg",
		titleStart: "Tour ",
		titleHighlight: "the platform",
		description:
			"We walk you through the platform and map the best services for your goals.",
	},
	{
		id: "get-answers",
		image: "https://i.pinimg.com/736x/81/2f/48/812f483910ca3a233d832a46de9b4113.jpg",
		titleStart: "Get ",
		titleHighlight: "answers",
		description:
			"Get clear answers on workflow, timelines, and how to maximize results.",
	},
	{
		id: "choose-plan",
		image: "https://i.pinimg.com/1200x/0d/fb/21/0dfb21ee4c30b477a8d6d5ece2f5301c.jpg",
		titleStart: "Choose ",
		titleHighlight: "the right plan",
		description:
			"Pick a plan that fits your brand goals and budget without guesswork.",
	},
];

const ScheduleDemoSection = () => {
	return (
		<section className="relative overflow-hidden bg-[#080808] py-16 font-sans text-white md:py-24">
			<div className="mx-auto max-w-[1180px] px-4 md:px-6">
				<motion.div
					initial={{ opacity: 0, y: 22 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, amount: 0.2 }}
					transition={{ duration: 0.45, ease: "easeOut" }}
					className="w-full"
				>
					<div className="text-center">
						<div className="inline-flex items-center gap-2 mb-2 md:mb-3">
							<div className="h-[1.5px] w-6 bg-[#f0514e]"></div>
							<span className="text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500">
								Get Started
							</span>
							<div className="h-[1.5px] w-6 bg-[#f0514e]"></div>
						</div>
						<h3 className="text-3xl md:text-4xl leading-[1.15] tracking-tight text-white md:text-[44px]">
							<span className="font-light">Schedule </span>
							<span className="font-bold text-[#f0514e]">a demo</span>
						</h3>
						<p className="text-[13px] text-gray-400 max-w-xl mx-auto mt-3 leading-relaxed">
							Book a walkthrough and we'll map the best services for your goals.
						</p>
					</div>

					{/* Cards */}
					<div className="mt-14 flex flex-wrap items-start justify-center gap-10 md:gap-7 xl:gap-10">
						{demoSteps.map((step) => (
							<div key={step.id} className="flex flex-col items-center">
							<div className="relative h-[280px] w-[320px]">
								<img
									src={step.image}
									alt=""
									className="absolute left-0 top-1/2 z-10 h-[155px] w-[155px] -translate-y-1/2 rounded-[12px] object-cover shadow-[4px_0_15px_rgba(0,0,0,0.4)]"
								/>
								<div className="absolute right-0 top-0 flex h-full w-[240px] flex-col justify-center rounded-2xl bg-[#242424] pl-[85px]">
										<p className="flex items-center text-[11px] font-bold uppercase leading-[1.7] tracking-[0.5px] text-white">
											<span className="mr-3 inline-block h-[5px] w-[5px] shrink-0 bg-[#eb4537]" />
											{step.description}
										</p>
									</div>
								</div>
								<h4 className="trusted-display-font mt-6 w-[240px] text-center text-lg font-bold uppercase tracking-[0.5px] text-white">
									{step.titleStart}
									<span>{step.titleHighlight}</span>
								</h4>
							</div>
						))}
					</div>

					<div className="mt-14 flex justify-center">
						<Link
							to="/schedule-demo"
							className="trusted-display-font inline-flex h-[60px] items-center justify-center rounded-full bg-[#eb4537] px-14 text-[1.25rem] font-bold text-white shadow-[0_10px_20px_rgba(235,69,55,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d13c30] hover:shadow-[0_15px_25px_rgba(235,69,55,0.4)]"
						>
							Schedule A Demo
						</Link>
					</div>
				</motion.div>
			</div>
		</section>
	);
};

export default ScheduleDemoSection;
