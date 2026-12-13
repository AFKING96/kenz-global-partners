import { Link } from "react-router-dom";
import { ArrowRight, Compass, EyeOff, FileCheck2, Handshake, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { ABOUT_VALUES, FEATURED_SERVICES } from "@/data/siteContent";
import { usePageMeta } from "@/lib/usePageMeta";

const VALUE_ICONS = [EyeOff, FileCheck2, ShieldCheck, Handshake];

export function AboutPage() {
  usePageMeta(
    "About KENZ | KENZ Global Partners",
    "KENZ Global Partners is a football executive search firm for clubs with ambition.",
  );

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#C6A15B]/20 bg-[#070E1C] py-16 text-[#F5F2EA] sm:py-20 lg:py-24">
        <div className="kenz-pitch-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative z-10 mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9BC80]">
            <span className="h-[1.5px] w-7 bg-[#C6A15B]" />
            <span>THE FIRM</span>
          </div>

          <h1 className="mt-5 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
            About KENZ
          </h1>
          <p className="mt-4 max-w-2xl font-display text-xl font-semibold text-[#D9BC80] sm:text-2xl">
            Football executive search for clubs with ambition.
          </p>
        </div>
      </section>

      {/* WHO WE ARE (White Editorial Surface) */}
      <section className="border-b border-[#0B1426]/10 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A8843F]">
                <span className="h-[1.5px] w-6 bg-[#C6A15B]" />
                <span>IDENTITY</span>
              </div>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0B1426]">
                Who We Are
              </h2>
            </div>

            <div className="space-y-5 text-[15.5px] leading-relaxed text-[#0B1426]/78 lg:col-span-8 sm:text-[16.5px]">
              <p>
                KENZ Global Partners is a specialist football executive search
                firm working alongside club owners, boards and ownership groups
                to appoint senior football leadership.
              </p>
              <p>
                KENZ comes from the Arabic word for treasure — reflecting a clear
                principle: the right leadership team is a club&apos;s greatest
                long-term asset. We run every mandate with rigour, confidentiality
                and direct accountability.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* OUR MISSION (Warm Cream Surface) */}
      <section className="relative border-b border-[#0B1426]/10 bg-[#F5F2EA] py-16 sm:py-20">
        <div className="kenz-pitch-grid-light pointer-events-none absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="rounded-md border border-[#C6A15B]/35 bg-[#0B1426] p-8 text-[#F5F2EA] shadow-executive sm:p-12">
            <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9BC80]">
              <span className="h-[1.5px] w-6 bg-[#C6A15B]" />
              <span>OUR MISSION</span>
            </div>
            <blockquote className="mt-5 max-w-3xl font-display text-2xl font-bold leading-snug tracking-tight text-[#F5F2EA] sm:text-3xl lg:text-[34px]">
              &ldquo;To help ambitious football clubs appoint the leaders who
              shape their future.&rdquo;
            </blockquote>
          </div>
        </div>
      </section>

      {/* OUR VALUES (White Surface) */}
      <section className="border-b border-[#0B1426]/10 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div>
            <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A8843F]">
              <span className="h-[1.5px] w-6 bg-[#C6A15B]" />
              <span>HOW WE WORK</span>
            </div>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0B1426]">
              Our Values
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_VALUES.map((val, idx) => {
              const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
              return (
                <motion.div
                  key={val.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.07 }}
                  className="flex h-full flex-col rounded-md border border-[#0B1426]/12 bg-[#F5F2EA]/50 p-6 transition-colors hover:border-[#C6A15B]/60"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#0B1426] text-[#C6A15B]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="font-display text-xs font-bold tracking-[0.16em] text-[#0B1426]/40">
                      {val.number}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-[#0B1426]">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#0B1426]/74">
                    {val.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHAT WE OFFER (Warm Cream Surface) */}
      <section className="bg-[#F5F2EA] py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A8843F]">
                <span className="h-[1.5px] w-6 bg-[#C6A15B]" />
                <span>MANDATE CAPABILITIES</span>
              </div>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0B1426]">
                What We Offer
              </h2>
            </div>

            <Link
              to="/services"
              className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1426] transition-colors hover:text-[#A8843F]"
            >
              <span>View all services</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {FEATURED_SERVICES.map((service) => (
              <Link
                key={service.id}
                to={`/services#${service.id}`}
                className="group relative flex h-full flex-col justify-between overflow-hidden rounded-md border border-[#0B1426]/12 bg-white p-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C6A15B]/70 hover:shadow-executive"
              >
                <span className="absolute inset-x-0 top-0 h-[2px] bg-[#C6A15B] opacity-40 transition-opacity group-hover:opacity-100" />
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold tracking-[0.16em] text-[#A8843F]">
                      {service.number}
                    </span>
                    <Compass className="h-4 w-4 text-[#0B1426]/35 transition-colors group-hover:text-[#C6A15B]" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-[#0B1426]">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#0B1426]/74">
                    {service.description}
                  </p>
                </div>

                <span className="mt-6 inline-flex items-center gap-2 border-t border-[#0B1426]/8 pt-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B1426] group-hover:text-[#A8843F]">
                  <span>View service</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <FinalCtaBanner
        surface="navy"
        eyebrow="START A CONVERSATION"
        heading="Discuss a leadership appointment with KENZ"
        description="Connect with KENZ Global Partners in strict confidence regarding your next senior football search."
        ctaLabel="DISCUSS A SEARCH"
        ctaTo="/contact"
      />
    </div>
  );
}
