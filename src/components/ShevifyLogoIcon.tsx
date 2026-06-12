interface ShevifyLogoIconProps {
  className?: string;
}

const ShevifyLogoIcon = ({ className }: ShevifyLogoIconProps) => {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="10"
        className="fill-[#001F3F] transition-colors duration-300 dark:fill-[#f8fafc]"
      />
      <path
        d="M35 15H20.5C17.3 15 15 17.1 15 20.1C15 22.5 16.6 24.2 19.4 24.8L27.4 26.4C29.2 26.8 30 27.5 30 28.7C30 30.1 28.8 31 26.8 31H13"
        className="stroke-[#1DC79B] transition-colors duration-300 dark:stroke-[#13b981]"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M31 11L35 15L31 19"
        className="stroke-[#1DC79B] transition-colors duration-300 dark:stroke-[#13b981]"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ShevifyLogoIcon;