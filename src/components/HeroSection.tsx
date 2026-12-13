import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HERO_ROLE_PILLARS } from "@/data/siteContent";

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
      });

      gsap.from(".hero-board-reveal", {
        y: 16,
        opacity: 0,
        duration: 0.9,
        delay: 0.18,
        ease: "power3.out",
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden border-b border-[#C6A15B]/20 bg-[#070E1C] pb-14 pt-12 sm:pb-16 sm:pt-16 lg:pb-20 lg:pt-20"
    >
      {/* Subtle studio lighting ambiance matching the tactical board backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 60% at 72% 48%, rgba(16, 28, 53, 0.55) 0%, rgba(7, 14, 28, 0.96) 72%), radial-gradient(circle at 12% 10%, rgba(198, 161, 91, 0.08) 0%, transparent 45%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1220px] px-5 sm:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* LEFT (~45%): Hero Editorial Content & CTAs */}
          <div className="relative z-20 lg:col-span-5">
            <div className="hero-stagger flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9BC80]">
              <span className="inline-block h-[1.5px] w-7 bg-[#C6A15B]" />
              <span>FOOTBALL EXECUTIVE SEARCH</span>
            </div>

            <h1 className="hero-stagger mt-5 font-display text-[34px] font-bold leading-[1.09] tracking-[-0.025em] text-[#F5F2EA] sm:text-[44px] lg:text-[48px] xl:text-[52px]">
              The people behind winning clubs.
            </h1>

            <p className="hero-stagger mt-5 max-w-[490px] text-[15.5px] leading-[1.68] text-[#F5F2EA]/80 sm:text-[16.5px]">
              We find sporting directors, technical directors and football leaders
              for ambitious clubs, with evidence-based searches handled in
              confidence.
            </p>

            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3.5">
              <Button
                variant="kenzGold"
                size="lg"
                onClick={() => navigate("/contact")}
                className="group rounded-sm px-6 text-[12px] uppercase tracking-[0.13em]"
              >
                <span>DISCUSS A SEARCH</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Button>

              <Button
                variant="kenzOutlineLight"
                size="lg"
                onClick={() => navigate("/executives")}
                className="rounded-sm px-5 text-[12px] uppercase tracking-[0.13em]"
              >
                FOR EXECUTIVES
              </Button>
            </div>

            {/* Subtle Role Taxonomy */}
            <div className="hero-stagger mt-9 border-t border-[#C6A15B]/20 pt-5">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium tracking-[0.04em] text-[#F5F2EA]/68 sm:text-[13px]">
                {HERO_ROLE_PILLARS.map((role, index) => (
                  <span key={role} className="inline-flex items-center gap-3">
                    {index > 0 && (
                      <span aria-hidden="true" className="text-[#C6A15B]/70">
                        /
                      </span>
                    )}
                    <span>{role}</span>
                  </span>
                ))}
              </p>
            </div>
          </div>

          {/* RIGHT (~55%): Supplied 3D Angled Football Tactical Board */}
          <div className="hero-board-reveal relative z-10 lg:col-span-7 lg:-ml-10 xl:-ml-16">
            <div className="relative mx-auto w-full">
              <img
                src="/images/kenz-tactical-board.png"
                alt="Gold-framed angled football tactical board with chalk pitch markings and directional arrows"
                loading="eager"
                decoding="async"
                className="block h-auto w-full select-none object-contain"
              />

              {/* Seamless perimeter blends into #070E1C so no hard rectangular frame appears */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#070E1C] via-[#070E1C]/65 to-transparent sm:w-24"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-[#070E1C]/85 to-transparent sm:w-6"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-[#070E1C] to-transparent sm:h-8"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#070E1C] to-transparent sm:h-10"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
