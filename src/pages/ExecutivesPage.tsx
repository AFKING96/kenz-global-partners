import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, EyeOff, ShieldCheck, UserCheck } from "lucide-react";
import { motion } from "motion/react";
import heroAvif from "@/assets/hero-stadium.avif";
import heroJpg from "@/assets/hero-stadium.jpg";
import heroWebp from "@/assets/hero-stadium.webp";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { OptimizedImage } from "@/components/OptimizedImage";
import {
  EXECUTIVE_NETWORK_ROLES,
  EXECUTIVE_PROMISES,
} from "@/data/siteContent";
import { usePageMeta } from "@/lib/usePageMeta";

const PROMISE_ICONS = [EyeOff, ShieldCheck, UserCheck];

export function ExecutivesPage() {
  usePageMeta(
    "For Football Executives | KENZ Global Partners",
    "Sporting directors, technical directors and senior football leaders: join the KENZ Global Partners confidential network.",
  );

  return (
    <div>
      {/* Editorial Dark Hero */}
      <section className="relative overflow-hidden border-b border-[#C6A15B]/20 bg-[#070E1C] py-16 text-[#F5F2EA] sm:py-20 lg:py-24">
        <div className="pointer-events-none absolute inset-0">
          <OptimizedImage
            avifSrc={heroAvif}
            webpSrc={heroWebp}
            fallbackSrc={heroJpg}
            alt="Architectural football stadium bowl at dusk"
            className="h-full w-full object-cover object-bottom opacity-30"
            loading="eager"
            decoding="async"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(7,14,28,0.97) 0%, rgba(7,14,28,0.88) 55%, rgba(11,20,38,0.8) 100%)",
            }}
          />
        </div>

        <div className="kenz-pitch-grid pointer-events-none absolute inset-0 opacity-35" />

        <div className="relative z-10 mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9BC80]">
              <span className="h-[1.5px] w-7 bg-[#C6A15B]" />
              <span>EXECUTIVE NETWORK</span>
            </div>

            <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-[#F5F2EA] sm:text-5xl">
              For Football Executives
            </h1>

            <p className="mt-4 font-display text-xl font-semibold leading-snug text-[#D9BC80] sm:text-2xl">
              The right opportunity starts with the right conversation.
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#F5F2EA]/78 sm:text-[17px]">
              We work with experienced football leaders whose track records speak
              for themselves. Our network connects senior executives with
              opportunities that align with their experience, ambitions and
              professional values.
            </p>

            <div className="mt-8">
              <Link
                to="/contact"
                className="group inline-flex items-center gap-2 rounded-sm bg-[#C6A15B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#070E1C] transition-colors hover:bg-[#D9BC80]"
              >
                <span>JOIN THE NETWORK</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Senior Leadership Profiles (Warm Cream) */}
      <section className="border-b border-[#0B1426]/10 bg-[#F5F2EA] py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A8843F]">
                <span className="h-[1.5px] w-6 bg-[#C6A15B]" />
                <span>LEADERSHIP SCOPE</span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0B1426] sm:text-3xl">
                Who we represent across global football
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[#0B1426]/74">
                KENZ partners discreetly with established and emerging senior
                decision-makers shaping football departments, recruitment models
                and academy pathways.
              </p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
              {EXECUTIVE_NETWORK_ROLES.map((role, idx) => (
                <motion.div
                  key={role}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="flex items-center gap-3 rounded-md border border-[#0B1426]/12 bg-white px-5 py-4 shadow-sm"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C6A15B]" />
                  <span className="font-display text-sm font-semibold text-[#0B1426]">
                    {role}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Executive Network Promises (White) */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A8843F]">
              <span className="h-[1.5px] w-6 bg-[#C6A15B]" />
              <span>OUR COMMITMENT TO LEADERS</span>
            </div>
            <h2 className="mt-3 font-display text-[28px] font-bold tracking-tight text-[#0B1426] sm:text-[34px]">
              Executive Network Promises
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {EXECUTIVE_PROMISES.map((promise, idx) => {
              const Icon = PROMISE_ICONS[idx % PROMISE_ICONS.length];
              return (
                <motion.div
                  key={promise.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="relative flex h-full flex-col rounded-md border border-[#0B1426]/12 bg-[#F5F2EA]/50 p-7"
                >
                  <span className="absolute inset-x-0 top-0 h-[2px] bg-[#C6A15B]/75" />
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#0B1426] text-[#C6A15B]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="inline-flex items-center gap-2 font-display text-xs font-bold tracking-[0.16em] text-[#0B1426]/45">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C2FF47]" />
                      {promise.number}
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-xl font-bold text-[#0B1426]">
                    {promise.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-[#0B1426]/74">
                    {promise.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <FinalCtaBanner
        surface="navy"
        eyebrow="PRIVATE INTRODUCTION"
        heading="Your next chapter deserves discretion."
        description="Introduce yourself to KENZ. Every conversation is handled in confidence."
        ctaLabel="JOIN THE NETWORK"
        ctaTo="/contact"
      />
    </div>
  );
}
