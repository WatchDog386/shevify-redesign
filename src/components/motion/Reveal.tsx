import { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export const Reveal = ({ children, delay = 0, className = "" }: RevealProps) => {
  return (
    <div className={className} style={{ transitionDelay: `${delay}s` }}>
      {children}
    </div>
  );
};
