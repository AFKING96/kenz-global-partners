import { Link } from "react-router-dom";

interface BrandLogoProps {
  onClick?: () => void;
}

export function BrandLogo({ onClick }: BrandLogoProps) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="group inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08172E] rounded-sm"
    >
      <span className="font-display text-[17px] font-bold uppercase tracking-[0.16em] text-white transition-opacity group-hover:opacity-90 sm:text-[18px]">
        KENZ GLOBAL PARTNERS
      </span>
    </Link>
  );
}
