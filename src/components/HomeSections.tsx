import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Compass, FileCheck2, Lock, Shield } from "lucide-react";
import { motion } from "motion/react";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import {
  FEATURED_SERVICES,
  SEARCH_PROCESS_STEPS,
  WHY_KENZ_CARDS,
} from "@/data/siteContent";

gsap.registerPlugin(ScrollTrigger);

const WHY_ICONS = [FileCheck2, Lock, Shield];

export function HomeSections() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from(".search-step-card", {
        scrollTrigger: {
          trigger: ".search-steps-grid",
          start: "top 84%",
          once: true,
        },
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.09,
        ease: "power2.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef}>
      {/* SECTION A — FEATURED SERVICES (Warm Cream Surface) */}
      <section className="border-b border-[#0B1426]/10 bg-[#F5F2EA] py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A8843F]">
                <span className="h-[1.5px] w-6 bg-[#C6A15B]" />
                <span>ADVISORY &amp; MANDATES</span>
              </div>
              <h2 className="mt-3 font-display text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#0B1426] sm:text-[34px]">
                Featured Services
              </h2>
            </div>

            <Link
              to="/services"
              className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1426] transition-colors hover:text-[#A8843F]"
            >
              <span>All five services</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {FEATURED_SERVICES.map((service, idx) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.07 }}
              >
                <Link
                  to={`/services#${service.id}`}
                  className="group relative flex h-full flex-col justify-between overflow-hidden rounded-md border border-[#0B1426]/12 bg-white p-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C6A15B]/70 hover:shadow-executive"
                >
                  <span className="absolute inset-x-0 top-0 h-[2px] bg-[#C6A15B] opacity-40 transition-opacity duration-200 group-hover:opacity-100" />
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-bold tracking-[0.18em] text-[#A8843F]">
                        {service.number}
                      </span>
                      <Compass className="h-4 w-4 text-[#0B1426]/35 transition-colors group-hover:text-[#C6A15B]" />
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-[#0B1426]">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-[14.5px] leading-relaxed text-[#0B1426]/72">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-2 border-t border-[#0B1426]/8 pt-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B1426] group-hover:text-[#A8843F]">
                    <span>Explore mandate</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION B — WHY KENZ (White Editorial Surface) */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A8843F]">
              <span className="h-[1.5px] w-6 bg-[#C6A15B]" />
              <span>OUR STANDARD</span>
            </div>
            <h2 className="mt-3 font-display text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#0B1426] sm:text-[34px]">
              Why KENZ
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {WHY_KENZ_CARDS.map((card, idx) => {
              const Icon = WHY_ICONS[idx % WHY_ICONS.length];
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="flex h-full flex-col rounded-md border border-[#0B1426]/12 bg-[#F5F2EA]/45 p-7 transition-colors hover:border-[#C6A15B]/60 hover:bg-[#F5F2EA]/75"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#C6A15B]/35 bg-[#0B1426] text-[#C6A15B]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="font-display text-xs font-bold tracking-[0.16em] text-[#0B1426]/40">
                      {card.number}
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-lg font-bold tracking-tight text-[#0B1426]">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#0B1426]/72">
                    {card.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION C — HOW A SEARCH WORKS (Navy 900 Pitch Process) */}
      <section className="relative overflow-hidden border-t border-[#C6A15B]/20 bg-[#0B1426] py-16 text-[#F5F2EA] sm:py-20 lg:py-24">
        <div className="kenz-pitch-grid pointer-events-none absolute inset-0 opacity-35" />

        <div className="relative z-10 mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9BC80]">
              <span className="h-[1.5px] w-6 bg-[#C6A15B]" />
              <span>SEARCH ARCHITECTURE</span>
            </div>
            <h2 className="mt-3 font-display text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#F5F2EA] sm:text-[34px]">
              How a Search Works
            </h2>
          </div>

          <div className="search-steps-grid relative mt-12">
            {/* Desktop connecting line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-6 right-6 top-6 hidden h-[1px] bg-gradient-to-r from-[#C6A15B]/30 via-[#C6A15B]/55 to-[#C2FF47]/65 lg:block"
            />

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {SEARCH_PROCESS_STEPS.map((item, idx) => {
                const isFinal = idx === SEARCH_PROCESS_STEPS.length - 1;
                return (
                  <div
                    key={item.step}
                    className="search-step-card relative flex flex-col rounded-md border border-[#C6A15B]/25 bg-[#070E1C]/85 p-6 backdrop-blur-sm transition-colors hover:border-[#C6A15B]/65"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={
                          isFinal
                            ? "inline-flex h-7 items-center rounded-sm bg-[#C2FF47] px-2.5 font-display text-[11px] font-bold tracking-[0.14em] text-[#070E1C]"
                            : "inline-flex h-7 items-center rounded-sm border border-[#C6A15B]/40 bg-[#101C35] px-2.5 font-display text-[11px] font-bold tracking-[0.14em] text-[#D9BC80]"
                        }
                      >
                        {item.step}
                      </span>
                      <span
                        aria-hidden="true"
                        className={
                          isFinal
                            ? "h-2 w-2 rounded-full bg-[#C2FF47]"
                            : "h-1.5 w-1.5 rounded-full bg-[#C6A15B]/60"
                        }
                      />
                    </div>

                    <h3 className="mt-5 font-display text-[17px] font-bold text-[#F5F2EA]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#F5F2EA]/72">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION D — FINAL CTA (Warm Cream contrast before Navy 950 Footer) */}
      <FinalCtaBanner
        surface="cream"
        heading="Planning a leadership change?"
        description="Every conversation is confidential."
        ctaLabel="DISCUSS A SEARCH"
        ctaTo="/contact"
      />
    </div>
  );
}
