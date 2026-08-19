import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;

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

const DemoCard = ({ step }: { step: (typeof demoSteps)[number] }) => (
	<div className="flex flex-col items-center">
		<div className="relative h-[230px] w-[260px] md:h-[280px] md:w-[320px]">
			<img
				src={step.image}
				alt=""
				className="absolute left-0 top-1/2 z-10 h-[130px] w-[130px] -translate-y-1/2 rounded-[12px] object-cover shadow-[4px_0_15px_rgba(0,0,0,0.4)] md:h-[155px] md:w-[155px]"
			/>
			<div className="absolute right-0 top-0 flex h-full w-[200px] flex-col justify-center rounded-2xl bg-[#242424] pl-[70px] md:w-[240px] md:pl-[85px]">
				<p className="flex items-center text-[10px] font-bold uppercase leading-[1.7] tracking-[0.5px] text-white md:text-[11px]">
					<span className="mr-3 inline-block h-[5px] w-[5px] shrink-0 bg-[#eb4537]" />
					{step.description}
				</p>
			</div>
		</div>
		<h4 className="trusted-display-font mt-4 w-[200px] text-center text-base font-bold uppercase tracking-[0.5px] text-white md:mt-6 md:w-[240px] md:text-lg">
			{step.titleStart}
			<span>{step.titleHighlight}</span>
		</h4>
	</div>
);

const ScheduleDemoSection = () => {
	const [index, setIndex] = useState(0);
	const [direction, setDirection] = useState(1);
	const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

	const goTo = (next: number, dir: number) => {
		setDirection(dir);
		setIndex((next + demoSteps.length) % demoSteps.length);
	};

	const resetTimer = () => {
		if (timerRef.current) clearInterval(timerRef.current);
		timerRef.current = setInterval(() => {
			setDirection(1);
			setIndex((prev) => (prev + 1) % demoSteps.length);
		}, 5000);
	};

	useEffect(() => {
		resetTimer();
		return () => {
			if (timerRef.current) clearInterval(timerRef.current);
		};
	}, []);

	const variants = {
		enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
		center: { x: 0, opacity: 1 },
		exit: (dir: number) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0 }),
	};

	return (
		<section className="relative overflow-hidden bg-[#080808] py-10 font-sans text-white md:py-24">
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
						<h3 className="text-xl md:text-4xl leading-[1.15] tracking-tight text-white md:text-[44px]">
							<span className="font-light">Schedule </span>
							<span className="font-bold text-[#f0514e]">a demo</span>
						</h3>
						<p className="text-[13px] text-gray-400 max-w-xl mx-auto mt-3 leading-relaxed">
							Book a walkthrough and we'll map the best services for your goals.
						</p>
					</div>

					{/* Mobile carousel — one card sweeps in at a time */}
					<div className="mt-8 md:hidden">
						<div className="relative overflow-hidden">
							<AnimatePresence initial={false} custom={direction} mode="popLayout">
								<motion.div
									key={index}
									custom={direction}
									variants={variants}
									initial="enter"
									animate="center"
									exit="exit"
									transition={{ duration: 0.45, ease }}
								>
									<DemoCard step={demoSteps[index]} />
								</motion.div>
							</AnimatePresence>
						</div>

						<div className="mt-5 flex items-center justify-between">
							<button
								type="button"
								aria-label="Previous demo step"
								onClick={() => {
									goTo(index - 1, -1);
									resetTimer();
								}}
								className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
							>
								<ChevronLeft className="h-5 w-5" />
							</button>

							<div className="flex items-center gap-2">
								{demoSteps.map((_, dotIndex) => (
									<button
										key={dotIndex}
										type="button"
										aria-label={`Go to demo step ${dotIndex + 1}`}
										onClick={() => {
											goTo(dotIndex, dotIndex > index ? 1 : -1);
											resetTimer();
										}}
										className={`h-2 rounded-full transition-all duration-300 ${
											dotIndex === index ? "w-6 bg-[#f0514e]" : "w-2 bg-white/25"
										}`}
									/>
								))}
							</div>

							<button
								type="button"
								aria-label="Next demo step"
								onClick={() => {
									goTo(index + 1, 1);
									resetTimer();
								}}
								className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
							>
								<ChevronRight className="h-5 w-5" />
							</button>
						</div>
					</div>

					{/* Desktop cards */}
					<div className="mt-8 hidden flex-wrap items-start justify-center gap-8 md:flex md:gap-7 xl:gap-10">
						{demoSteps.map((step, i) => (
							<motion.div
								key={step.id}
								initial={{ opacity: 0, x: 60 }}
								whileInView={{ opacity: 1, x: 0 }}
								viewport={{ once: true, amount: 0.4 }}
								transition={{ duration: 0.55, delay: i * 0.15, ease }}
							>
								<DemoCard step={step} />
							</motion.div>
						))}
					</div>

					<div className="mt-8 flex justify-center md:mt-14">
						<Link
							to="/schedule-demo"
							className="trusted-display-font inline-flex h-12 items-center justify-center rounded-full bg-[#eb4537] px-8 text-base font-bold text-white shadow-[0_10px_20px_rgba(235,69,55,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d13c30] hover:shadow-[0_15px_25px_rgba(235,69,55,0.4)] md:h-[60px] md:px-14 md:text-[1.25rem]"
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
