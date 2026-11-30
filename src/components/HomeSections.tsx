import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Award,
  Briefcase,
  Calculator,
  ClipboardList,
  Code2,
  Handshake,
  Headphones,
  ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import {
  HOW_WE_WORK_STEPS,
  REMOTE_TEAMS_WE_BUILD,
  WHY_KENZ_VALUES,
} from "@/data/siteContent";

gsap.registerPlugin(ScrollTrigger);

const TEAM_ICONS = {
  headphones: Headphones,
  briefcase: Briefcase,
  clipboard: ClipboardList,
  calculator: Calculator,
  code: Code2,
};

const VALUE_ICONS = {
  shield: ShieldCheck,
  award: Award,
  handshake: Handshake,
  globe: ShieldCheck,
};

export function HomeSections() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".work-step-card", {
        scrollTrigger: {
          trigger: ".work-steps-grid",
          start: "top 85%",
          once: true,
        },
        y: 18,
        opacity: 0,
        duration: 0.5,
        stagger: 0.09,
        ease: "power2.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef}>
      {/* SECTION 03 — REMOTE TEAMS WE BUILD */}
      <section id="remote-teams" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#355070]">
              Remote Workforce Solutions
            </p>
            <h2 className="mt-2 font-display text-[30px] font-bold leading-tight tracking-[-0.02em] text-[#0B1D3A] sm:text-[34px]">
              Remote teams we build
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {REMOTE_TEAMS_WE_BUILD.map((team, idx) => {
              const Icon = TEAM_ICONS[team.iconName];
              return (
                <motion.div
                  key={team.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                >
                  <Card className="h-full border-slate-200/85 bg-white shadow-sm transition-shadow hover:shadow-card">
                    <CardHeader className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Icon className="h-7 w-7 stroke-[1.5] text-[#0E264A]" />
                        <span className="font-display text-xs font-bold tracking-widest text-slate-400">
                          {team.number}
                        </span>
                      </div>
                      <CardTitle className="text-[16.5px] font-bold text-[#0B1D3A]">
                        {team.title}
                      </CardTitle>
                      <CardDescription className="text-[13.5px] text-slate-600">
                        {team.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 04 — HOW WE WORK */}
      <section className="border-y border-slate-200/80 bg-slate-50/70 py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#355070]">
              Our Process
            </p>
            <h2 className="mt-2 font-display text-[30px] font-bold tracking-[-0.02em] text-[#0B1D3A] sm:text-[34px]">
              How we work
            </h2>
          </div>

          <div className="work-steps-grid mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_WE_WORK_STEPS.map((item) => (
              <Card
                key={item.step}
                className="work-step-card border-slate-200/90 bg-white shadow-sm"
              >
                <CardHeader>
                  <span className="font-display text-xs font-bold tracking-widest text-[#1B4272]">
                    STEP {item.step}
                  </span>
                  <CardTitle className="pt-2 text-lg text-[#0B1D3A]">
                    {item.title}
                  </CardTitle>
                  <CardDescription className="text-[13.5px]">
                    {item.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 05 — WHY KENZ */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#355070]">
              Our Commitment
            </p>
            <h2 className="mt-2 font-display text-[30px] font-bold tracking-[-0.02em] text-[#0B1D3A] sm:text-[34px]">
              Why KENZ
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {WHY_KENZ_VALUES.map((value, idx) => {
              const Icon = VALUE_ICONS[value.iconName];
              return (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                >
                  <Card className="h-full border-slate-200/90 bg-white shadow-sm">
                    <CardHeader className="space-y-3">
                      <Icon className="h-7 w-7 stroke-[1.5] text-[#0E264A]" />
                      <CardTitle className="text-lg text-[#0B1D3A]">
                        {value.title}
                      </CardTitle>
                      <CardDescription className="text-[14px]">
                        {value.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 06 — FINAL CTA */}
      <FinalCtaBanner
        heading="Planning to grow?"
        description="We help companies hire, build remote teams and enter new markets."
      />
    </div>
  );
}

