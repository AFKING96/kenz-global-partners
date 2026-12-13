import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  onClick?: () => void;
  className?: string;
  compactSubtext?: boolean;
}

export function BrandLogo({
  onClick,
  className,
  compactSubtext = false,
}: BrandLogoProps) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className={cn(
        "group inline-flex flex-col rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070E1C]",
        className,
      )}
    >
      <span className="font-display text-[15px] font-bold uppercase tracking-[0.2em] text-[#F5F2EA] transition-colors group-hover:text-[#D9BC80] sm:text-[17px]">
        KENZ GLOBAL PARTNERS
      </span>
      {compactSubtext && (
        <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#C6A15B]">
          Football Executive Search
        </span>
      )}
    </Link>
  );
}
