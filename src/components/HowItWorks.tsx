import type { ReactNode } from "react";

type Step = {
  id: string;
  number: number;
  dot: boolean;
  icon: ReactNode;
  lines: string[];
};

const steps: Step[] = [
  {
    id: "upload",
    number: 1,
    dot: false,
    icon: <path d="M4 18h16M12 14V4M8 8l4-4 4 4" />,
    lines: ["You give the brief &", "upload the file via FTP"],
  },
  {
    id: "edit",
    number: 2,
    dot: true,
    icon: (
      <>
        <rect x="2" y="4" width="20" height="12" rx="1" ry="1" />
        <polygon points="10,7 15,10 10,13" />
        <circle cx="7" cy="18" r="1.5" />
        <circle cx="7" cy="22" r="1.5" />
        <line x1="8.5" y1="18.5" x2="13" y2="21" />
        <line x1="8.5" y1="21.5" x2="13" y2="19" />
      </>
    ),
    lines: ["We edit the video", "according to the", "brief"],
  },
  {
    id: "review",
    number: 3,
    dot: true,
    icon: (
      <>
        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="15 2 15 8 21 8" />
        <line x1="8" y1="13" x2="12" y2="13" />
        <line x1="8" y1="17" x2="10" y2="17" />
        <circle cx="15" cy="14" r="3" />
        <line x1="17.1" y1="16.1" x2="20" y2="19" />
      </>
    ),
    lines: ["You review the", "final output for", "approval"],
  },
  {
    id: "download",
    number: 4,
    dot: true,
    icon: <path d="M4 18h16M12 4v10M8 10l4 4 4-4" />,
    lines: ["Edited file ready", "to download", "via FTP"],
  },
];

const stepPositions = [
  { top: 60, left: 0 },
  { top: 130, left: 240 },
  { top: 60, left: 480 },
  { top: 130, left: 720 },
];

const StepBlock = ({ step, numberClass }: { step: Step; numberClass: string }) => {
  return (
    <>
      <div className="flex h-4 items-center" style={step.dot ? undefined : { marginLeft: 8 }}>
        {step.dot && <span className="mr-2 h-4 w-4 shrink-0 rounded-full bg-[#E52421]" />}
        <span className="text-[13px] font-bold uppercase tracking-[1px]">Step</span>
      </div>
      <div className="flex items-start">
        <span className={`${numberClass} font-black leading-[0.75] tracking-[-4px]`}>
          {step.number}
        </span>
        <div className="flex max-w-[130px] flex-col pt-[15px]">
          <div className="mb-2 h-8 w-8">
            <svg
              className="h-full w-full"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#E52421"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {step.icon}
            </svg>
          </div>
          <div className="text-[11px] font-bold uppercase leading-[1.4]">
            {step.lines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden px-6 py-16 font-sans text-white md:py-24"
      style={{
        background: "radial-gradient(circle at center, #151515 0%, #000000 80%)",
      }}
    >
      {/* Dot grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage: "radial-gradient(#1a1a1a 1.5px, transparent 1.5px)",
          backgroundSize: "14px 14px",
        }}
      />
      {/* Giant background 'V' */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-10 top-5 z-0 hidden select-none text-[1100px] font-black leading-[0.7] tracking-[-30px] lg:block"
        style={{
          background: "linear-gradient(180deg,#dddddd 0%,#333333 45%,#050505 80%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        V
      </div>

      <div className="relative z-10 mx-auto max-w-[1300px]">
        {/* Header */}
        <div className="mb-[50px] xl:ml-[310px]">
          <div className="mb-5 hidden items-center xl:flex xl:-ml-[50px]">
            <div className="h-1.5 w-1.5 rounded-full bg-[#999]" />
            <div className="mx-2.5 w-[100px] border-t-2 border-dashed border-[#777]" />
            <div className="h-[18px] w-[18px] rounded-full border-[3px] border-white bg-[#050505]" />
            <div className="mx-2.5 w-[180px] border-t-2 border-dashed border-[#777]" />
            <div className="h-1.5 w-1.5 rounded-full bg-[#999]" />
          </div>
          <div className="inline-flex items-center gap-2 mb-2 md:mb-3">
            <div className="h-[1.5px] w-6 bg-[#f0514e]"></div>
            <span className="text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500">
              Process
            </span>
            <div className="h-[1.5px] w-6 bg-[#f0514e]"></div>
          </div>
          <h1 className="text-3xl md:text-4xl leading-[1.15] tracking-tight text-white xl:text-[44px]">
            <span className="font-light">How does this </span>
            <span className="font-bold text-[#f0514e]">work?</span>
          </h1>
        </div>

        {/* Desktop timeline */}
        <div
          className="relative hidden h-[350px] w-[950px] xl:block"
          style={{ marginLeft: 320 }}
        >
          {/* Continuous dashed connection line */}
          <svg
            className="pointer-events-none absolute left-0 top-0 z-0 h-full w-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M 150 100 L 248 138 L 488 68 L 728 138"
              stroke="#666"
              strokeWidth="2"
              strokeDasharray="6,4"
              fill="none"
            />
          </svg>

          {steps.map((step, index) => {
            const pos = stepPositions[index];
            return (
              <div
                key={step.id}
                className="absolute z-[1] flex w-[230px] flex-col"
                style={{ top: pos.top, left: pos.left }}
              >
                <StepBlock step={step} numberClass="text-[130px]" />
              </div>
            );
          })}
        </div>

        {/* Mobile / tablet timeline - zigzag */}
        <div className="relative mx-auto w-full max-w-[560px] px-4 sm:px-0 xl:hidden">
          {/* Zigzag dashed connection line */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full"
            viewBox="0 0 100 800"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M 30 40 L 70 240 L 30 440 L 70 640"
              stroke="#666"
              strokeWidth="2"
              strokeDasharray="6,4"
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <div className="relative z-[1]">
            {steps.map((step, index) => {
              const isLeft = index % 2 === 0;
              return (
                <div key={step.id} className="relative h-[200px] w-full">
                  {isLeft ? (
                    <>
                      <span className="absolute left-[30%] top-7 h-4 w-4 rounded-full bg-[#E52421]" />
                      <div className="absolute left-[35%] top-0 w-[55%]">
                        <StepBlock step={step} numberClass="text-[72px] sm:text-[96px]" />
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="absolute right-[30%] top-7 h-4 w-4 rounded-full bg-[#E52421]" />
                      <div className="absolute right-[35%] top-0 w-[55%] text-right">
                        <StepBlock step={step} numberClass="text-[72px] sm:text-[96px]" />
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
