import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FinalCtaBannerProps {
  heading: string;
  description?: string;
  ctaLabel?: string;
  ctaTo?: string;
  eyebrow?: string;
  surface?: "navy" | "cream";
}

export function FinalCtaBanner({
  heading,
  description,
  ctaLabel = "DISCUSS A SEARCH",
  ctaTo = "/contact",
  eyebrow = "CONFIDENTIAL ENQUIRY",
  surface = "cream",
}: FinalCtaBannerProps) {
  const isNavy = surface === "navy";

  return (
    <section
      className={cn(
        "border-t py-16 sm:py-20",
        isNavy
          ? "border-[#C6A15B]/20 bg-[#0B1426] text-[#F5F2EA]"
          : "border-[#0B1426]/10 bg-[#F5F2EA] text-[#0B1426]",
      )}
    >
      <div className="mx-auto flex max-w-[1220px] flex-col items-start justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <div className="flex items-center gap-2.5">
            <span className="h-[1.5px] w-6 bg-[#C6A15B]" />
            <span
              className={cn(
                "text-[11px] font-semibold uppercase tracking-[0.18em]",
                isNavy ? "text-[#D9BC80]" : "text-[#A8843F]",
              )}
            >
              {eyebrow}
            </span>
          </div>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl lg:text-[34px]">
            {heading}
          </h2>
          {description && (
            <p
              className={cn(
                "mt-2.5 text-sm leading-relaxed sm:text-base",
                isNavy ? "text-[#F5F2EA]/75" : "text-[#0B1426]/72",
              )}
            >
              {description}
            </p>
          )}
        </div>

        <Button
          asChild
          variant={isNavy ? "kenzGold" : "kenzNavy"}
          size="lg"
          className="group shrink-0 rounded-sm px-6 text-[12px] uppercase tracking-[0.13em]"
        >
          <Link to={ctaTo}>
            <span>{ctaLabel}</span>
            <ArrowRight className="h-4 w-4 text-[#C6A15B] transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
