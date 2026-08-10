import { Link } from "react-router-dom";

const teamAvatars = [
  { initials: "BR", ring: "#a855f7", gradient: "linear-gradient(135deg,#f472b6,#a855f7)" },
  { initials: "LM", ring: "#3b82f6", gradient: "linear-gradient(135deg,#60a5fa,#3b82f6)" },
  { initials: "SK", ring: "#a855f7", gradient: "linear-gradient(135deg,#c084fc,#8b5cf6)" },
  { initials: "JO", ring: "#f97316", gradient: "linear-gradient(135deg,#fb923c,#f97316)" },
];

const editorAvatars = [
  {
    name: "Brent Salamorin",
    initials: "BR",
    gradient: "linear-gradient(135deg,#f472b6,#a855f7)",
  },
  {
    name: "Luiz Murphy",
    initials: "LM",
    gradient: "linear-gradient(135deg,#60a5fa,#3b82f6)",
  },
];

const PlusIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
  </svg>
);

const CheckIcon = () => (
  <svg className="h-3 w-3 text-[#10b981]" viewBox="0 0 20 20" fill="currentColor">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
      clipRule="evenodd"
    />
  </svg>
);

const BellIcon = () => (
  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
  </svg>
);

const ChatIcon = () => (
  <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zM7 8H5v2h2V8zm2 0h2v2H9V8zm6 0h-2v2h2V8z"
      clipRule="evenodd"
    />
  </svg>
);

const WhatWeDo = () => {
  return (
    <section
      id="what-we-do"
      className="relative overflow-hidden bg-white px-6 py-16 text-white"
    >
      <Link
        to="/faq"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-[#ff2020] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_20px_rgba(255,32,32,0.4)] transition-colors hover:bg-[#e61c1c]"
      >
        <PlusIcon />
        Questions? Get answers 🎁
      </Link>

      <div className="mx-auto max-w-[1000px]">
        {/* Header Section */}
        <div className="mb-16 flex flex-col items-center text-center">
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-[#111] md:text-5xl">
            What we do
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#555] md:text-base">
            Every order includes motion graphics, branded transitions, color
            correction, licensed music, and more. Our streamlined, stress-free process
            turns your footage into on-brand content while you stay focused on your
            business.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Card 1: Dedicated Team */}
          <div className="relative flex min-h-[500px] flex-col overflow-hidden rounded-[2rem] border border-[#2a2a2a] bg-[#171717] p-8 md:row-span-2">
            <div
              aria-hidden="true"
              className="absolute inset-0 h-3/4 opacity-80"
              style={{
                background:
                  "radial-gradient(circle at top left, rgba(249, 115, 22, 0.4) 0%, rgba(219, 39, 119, 0.2) 50%, rgba(0,0,0,0) 80%)",
              }}
            />

            {/* Floating Avatars & Tags UI */}
            <div className="relative z-10 mb-16 mt-8 flex flex-1 items-center justify-center">
              <div className="relative flex w-full justify-center">
                {/* Tags */}
                <div className="absolute -top-6 left-4 -rotate-6 rounded-full bg-[#f43f5e] px-3 py-1 text-[10px] font-bold text-white shadow-lg">
                  Video Editor
                </div>
                <div className="absolute right-2 top-2 rotate-3 rounded-full bg-[#a855f7] px-3 py-1 text-[10px] font-bold text-white shadow-lg">
                  Video Manager
                </div>
                <div className="absolute -bottom-8 left-0 -rotate-3 rounded-full bg-[#3b82f6] px-3 py-1 text-[10px] font-bold text-white shadow-lg">
                  Thumbnail Artist
                </div>
                <div className="absolute -bottom-4 right-4 rotate-6 rounded-full bg-[#f97316] px-3 py-1 text-[10px] font-bold text-white shadow-lg">
                  Channel Manager
                </div>

                {/* Avatars */}
                <div className="flex items-center justify-center">
                  {teamAvatars.map((avatar, index) => (
                    <div
                      key={avatar.initials}
                      className={`relative flex h-16 w-16 items-center justify-center rounded-full border-[3px] object-cover shadow-xl ${
                        index === 0 ? "z-[4]" : index === 1 ? "-ml-4 z-[3]" : index === 2 ? "-ml-4 z-[2]" : "-ml-4 z-[1]"
                      } text-sm font-bold text-white`}
                      style={{ borderColor: avatar.ring, background: avatar.gradient }}
                    >
                      {avatar.initials}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-auto">
              <h3 className="mb-3 text-xl font-semibold">Dedicated team</h3>
              <p className="text-sm leading-relaxed text-[#a1a1aa]">
                You work with the same team on every video: your video manager, video
                editor(s), thumbnail artist, and YouTube channel manager.
              </p>
            </div>
          </div>

          {/* Card 2: Multiple Editors */}
          <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[2rem] border border-[#2a2a2a] bg-[#171717] p-8 md:col-span-2">
            {/* Graphic Area */}
            <div className="relative mb-6 flex h-32 w-full items-center justify-center">
              {/* Plus Button */}
              <div className="absolute left-[15%] z-20 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#ff5e4d] to-[#d62828] text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]">
                <PlusIcon />
              </div>

              {/* Editor 1 */}
              <div className="absolute left-[25%] top-0 z-10 flex items-center gap-3 rounded-xl border border-[#333] bg-[#222222] p-2.5 pr-4 shadow-xl">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ background: editorAvatars[0].gradient }}
                >
                  {editorAvatars[0].initials}
                </div>
                <div className="flex flex-col">
                  <span className="flex items-center gap-1.5 text-xs font-semibold">
                    {editorAvatars[0].name}
                    <CheckIcon />
                  </span>
                  <span className="text-[10px] text-gray-400">Your Video Editor</span>
                </div>
              </div>

              {/* Editor 2 */}
              <div className="absolute bottom-2 right-[20%] z-20 flex items-center gap-3 rounded-xl border border-[#333] bg-[#222222] p-2.5 pr-4 shadow-xl">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ background: editorAvatars[1].gradient }}
                >
                  {editorAvatars[1].initials}
                </div>
                <div className="flex flex-col">
                  <span className="flex items-center gap-1.5 text-xs font-semibold">
                    {editorAvatars[1].name}
                    <CheckIcon />
                  </span>
                  <span className="text-[10px] text-gray-400">Your Video Editor</span>
                </div>
              </div>

              {/* Faded Background Card */}
              <div className="absolute -right-4 top-2 h-24 w-48 rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] opacity-50" />
            </div>

            <div className="mt-auto">
              <h3 className="mb-2 text-xl font-semibold">Multiple editors</h3>
              <p className="text-sm leading-relaxed text-[#a1a1aa]">
                Producing a lot of videos? We're the only online video editing service
                that gives you multiple editors at no extra cost.
              </p>
            </div>
          </div>

          {/* Card 3: Real-time updates */}
          <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[2rem] border border-[#2a2a2a] bg-[#171717] p-8">
            <div
              aria-hidden="true"
              className="absolute inset-0 h-full"
              style={{
                background:
                  "radial-gradient(circle at left, rgba(220, 38, 38, 0.3) 0%, rgba(0,0,0,0) 60%)",
              }}
            />

            <div className="relative z-10 mb-4 flex h-28 items-center">
              {/* Notification UI */}
              <div className="flex w-full max-w-[220px] items-center gap-4 rounded-xl border border-[#333] bg-[#242424] p-3 shadow-lg">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ef4444] text-white shadow-[0_0_10px_rgba(239,68,68,0.5)]">
                  <BellIcon />
                </div>
                <div className="flex w-full flex-col gap-1.5">
                  <span className="text-xs font-semibold text-white">Update posted</span>
                  <div className="h-1.5 w-2/3 rounded-full bg-[#3f3f46]" />
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-auto">
              <h3 className="mb-2 text-xl font-semibold">Real-time updates</h3>
              <p className="text-sm leading-relaxed text-[#a1a1aa]">
                We send you updates every 24 hours. And: You can always chat with your
                team directly at any time.
              </p>
            </div>
          </div>

          {/* Card 4: Unlimited revisions */}
          <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[2rem] border border-[#2a2a2a] bg-[#171717] p-8">
            <div className="relative z-10 mb-4 flex h-28 items-center justify-end pr-2">
              {/* Chat UI Background blur */}
              <div className="absolute right-8 top-8 h-16 w-16 rounded-full bg-[#ff6b4a] opacity-30 blur-2xl" />

              {/* Chat UI element */}
              <div className="relative z-10 flex max-w-[200px] items-start gap-3 rounded-xl border border-[#333] bg-[#242424] p-3 pr-5 shadow-lg">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ff6b4a] text-[10px] font-bold text-white">
                  Y
                </div>
                <div className="flex flex-col">
                  <span className="mb-0.5 text-[10px] font-semibold text-gray-300">
                    You <span className="ml-1 font-normal text-[#555]">—</span>
                  </span>
                  <span className="text-xs leading-snug text-gray-200">
                    <span className="mr-1 rounded bg-[#333] px-1 py-0.5 text-[9px]">
                      2:41:05
                    </span>
                    Maybe we should shorten this part?
                  </span>
                </div>

                {/* Mini orange chat indicator */}
                <div className="absolute -bottom-2 -left-2 flex h-7 w-7 items-center justify-center rounded-full border-4 border-[#171717] bg-gradient-to-br from-[#ff7e5f] to-[#feb47b]">
                  <ChatIcon />
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-auto">
              <h3 className="mb-2 text-xl font-semibold">Unlimited revisions</h3>
              <p className="text-sm leading-relaxed text-[#a1a1aa]">
                Say goodbye to lengthy revision cycles! Leave comments directly on your
                drafts with our review tool.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhatWeDo;
