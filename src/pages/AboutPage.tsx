import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Compass,
  Globe,
  Handshake,
  Laptop,
  Layers,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ABOUT_VALUES, WHAT_WE_DO_SERVICES } from "@/data/siteContent";
import { usePageMeta } from "@/lib/usePageMeta";

const VALUE_ICONS = {
  shield: ShieldCheck,
  award: Award,
  globe: Globe,
  handshake: Handshake,
};

const SERVICE_ICONS = {
  users: Users,
  laptop: Laptop,
  layers: Layers,
};

export function AboutPage() {
  usePageMeta(
    "About Us | KENZ Global Partners",
    "KENZ Global Partners helps businesses grow through the right people and the right markets.",
  );

  return (
    <div>
      {/* SECTION 01 — HERO */}
      <section className="bg-[#08172E] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-300">
            KENZ Global Partners
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
            About us
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
            KENZ Global Partners helps businesses grow through the right people
            and the right markets.
          </p>
        </div>
      </section>

      {/* SECTION 02 — WHO WE ARE */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#355070]">
                Our Identity
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1D3A]">
                Who we are
              </h2>
            </div>

            <div className="space-y-5 text-base leading-relaxed text-slate-700 lg:col-span-8">
              <p>
                KENZ comes from the Arabic word for treasure. We believe the
                right people are a company&apos;s real treasure.
              </p>
              <p>
                We are a new agency bringing together recruitment, remote
                workforce solutions and business expansion, so companies can
                grow with one partner.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03 — WHERE WE ARE GOING */}
      <section className="border-y border-slate-200/80 bg-slate-50/70 py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#355070]">
              Direction
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1D3A]">
              Where we are going
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Card className="border-slate-200/90 bg-white shadow-sm">
              <CardHeader className="space-y-3">
                <Target className="h-7 w-7 stroke-[1.5] text-[#0E264A]" />
                <CardTitle className="text-xl text-[#0B1D3A]">
                  Our Mission
                </CardTitle>
                <CardDescription className="text-[15px] leading-relaxed text-slate-600">
                  To connect businesses with the people, partners and
                  opportunities they need to grow.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-slate-200/90 bg-white shadow-sm">
              <CardHeader className="space-y-3">
                <Compass className="h-7 w-7 stroke-[1.5] text-[#0E264A]" />
                <CardTitle className="text-xl text-[#0B1D3A]">
                  Our Vision
                </CardTitle>
                <CardDescription className="text-[15px] leading-relaxed text-slate-600">
                  To be a trusted global partner, making it easier to hire, work
                  and grow across borders.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* SECTION 04 — OUR VALUES */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#355070]">
              How We Operate
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1D3A]">
              Our values
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_VALUES.map((val, idx) => {
              const Icon = VALUE_ICONS[val.iconName];
              return (
                <motion.div
                  key={val.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.07 }}
                >
                  <Card className="h-full border-slate-200/90 bg-white shadow-sm">
                    <CardHeader className="space-y-3">
                      <Icon className="h-7 w-7 stroke-[1.5] text-[#0E264A]" />
                      <CardTitle className="text-lg text-[#0B1D3A]">
                        {val.title}
                      </CardTitle>
                      <CardDescription className="text-[14px]">
                        {val.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 05 — WHAT WE OFFER */}
      <section className="border-t border-slate-200/80 bg-slate-50/70 py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#355070]">
              Services Overview
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1D3A]">
              What we offer
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {WHAT_WE_DO_SERVICES.map((service) => {
              const Icon = SERVICE_ICONS[service.iconName];
              return (
                <Link
                  key={service.id}
                  to={`/services#${service.id}`}
                  className="group block h-full"
                >
                  <Card className="h-full border-slate-200/90 bg-white shadow-sm transition-shadow group-hover:shadow-card">
                    <CardHeader className="space-y-3">
                      <Icon className="h-7 w-7 stroke-[1.5] text-[#0E264A]" />
                      <CardTitle className="text-lg text-[#0B1D3A]">
                        {service.title}
                      </CardTitle>
                      <CardDescription className="text-[14px]">
                        {service.aboutShortDescription}
                      </CardDescription>
                      <span className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-[#0E264A]">
                        <span>Learn more</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 06 — FINAL CTA */}
      <FinalCtaBanner
        heading="Let us grow together"
        description="Connect with KENZ Global Partners to discuss your hiring, remote team, or expansion plans."
      />
    </div>
  );
}
