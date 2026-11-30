import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FinalCtaBannerProps {
  heading: string;
  description?: string;
}

export function FinalCtaBanner({ heading, description }: FinalCtaBannerProps) {
  return (
    <section className="bg-[#08172E] py-16 text-white">
      <div className="mx-auto flex max-w-[1220px] flex-col items-start justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {heading}
          </h2>
          {description && (
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              {description}
            </p>
          )}
        </div>
        <Button asChild variant="heroPrimary" size="lg" className="group">
          <Link to="/contact">
            <span>Talk to us</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>
    </section>
  );
}

