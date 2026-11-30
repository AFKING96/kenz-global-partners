import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";
import heroAvif from "@/assets/hero-skyline.avif";
import heroJpg from "@/assets/hero-skyline.jpg";
import heroWebp from "@/assets/hero-skyline.webp";
import { OptimizedImage } from "@/components/OptimizedImage";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.11,
        ease: "power3.out",
      });

      gsap.fromTo(
        ".hero-backdrop",
        { scale: 1.05 },
        { scale: 1, duration: 1.4, ease: "power2.out" },
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-[#061326] pb-24 pt-14 sm:pb-28 sm:pt-16 lg:pb-32 lg:pt-20"
    >
      {/* Optimized WebP / AVIF Skyline + Global Network Backdrop */}
      <div className="hero-backdrop pointer-events-none absolute inset-0">
        <OptimizedImage
          avifSrc={heroAvif}
          webpSrc={heroWebp}
          fallbackSrc={heroJpg}
          alt="International city skyline at twilight representing global business expansion"
          className="h-full w-full object-cover object-right"
          loading="eager"
          decoding="async"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(6,19,38,0.97) 0%, rgba(7,21,42,0.91) 38%, rgba(8,23,46,0.42) 66%, rgba(8,23,46,0.12) 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-24"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,19,38,0) 0%, rgba(6,19,38,0.55) 100%)",
          }}
        />
      </div>

      {/* Hero Foreground Content */}
      <div className="relative z-10 mx-auto max-w-[1220px] px-5 sm:px-8">
        <div className="max-w-[540px]">
          <div className="hero-stagger flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300/95">
            <span className="inline-block h-[1.5px] w-7 bg-slate-300/75" />
            <span>KENZ Global Partners</span>
          </div>

          <h1 className="hero-stagger mt-5 font-display text-[36px] font-bold leading-[1.11] tracking-[-0.02em] text-white sm:text-[44px] lg:text-[48px]">
            Discover the talent.
            <br />
            Expand the world.
          </h1>

          <p className="hero-stagger mt-5 max-w-[495px] text-[15.5px] leading-[1.6] text-slate-200/90 sm:text-[16.5px]">
            We help companies hire, build remote teams and enter new markets.
          </p>

          <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3.5">
            <Button
              variant="heroPrimary"
              size="lg"
              onClick={() => navigate("/contact")}
              className="group rounded-md px-6"
            >
              <span>Talk to us</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Button>

            <Button
              variant="heroGhost"
              size="lg"
              onClick={() => navigate("/services")}
              className="rounded-md px-5"
            >
              Our services
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
