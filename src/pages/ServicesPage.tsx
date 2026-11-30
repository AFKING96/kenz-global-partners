import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, CheckCircle2, Globe2, Laptop, Layers, MapPin, Users } from "lucide-react";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SERVICES_PAGE_REMOTE_CATEGORIES } from "@/data/siteContent";
import { usePageMeta } from "@/lib/usePageMeta";

export function ServicesPage() {
  const { hash } = useLocation();

  usePageMeta(
    "Our Services | KENZ Global Partners",
    "Recruitment, Remote Workforce Solutions, and Business Expansion services from KENZ Global Partners.",
  );

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace("#", ""));
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [hash]);

  return (
    <div>
      {/* Hero */}
      <section className="bg-[#08172E] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-300">
            KENZ Global Partners
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Our services
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
            Three integrated solutions designed to help companies hire, build
            remote teams, and enter new markets with one partner.
          </p>
        </div>
      </section>

      {/* SERVICE 01 — RECRUITMENT */}
      <section id="recruitment" className="scroll-mt-24 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#08172E] text-white">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-xs font-bold tracking-widest text-[#355070]">
                01
              </span>
              <h2 className="font-display text-2xl font-bold text-[#0B1D3A] sm:text-3xl">
                Recruitment
              </h2>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <Card className="border-slate-200/90 bg-white shadow-sm">
              <CardHeader className="space-y-3">
                <Globe2 className="h-7 w-7 stroke-[1.5] text-[#0E264A]" />
                <CardTitle className="text-xl text-[#0B1D3A]">
                  International
                </CardTitle>
                <CardDescription className="text-[15px] leading-relaxed text-slate-600">
                  Connecting companies with qualified talent from around the
                  world.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-slate-200/90 bg-white shadow-sm">
              <CardHeader className="space-y-3">
                <MapPin className="h-7 w-7 stroke-[1.5] text-[#0E264A]" />
                <CardTitle className="text-xl text-[#0B1D3A]">Local</CardTitle>
                <CardDescription className="text-[15px] leading-relaxed text-slate-600">
                  Helping businesses hire the right employees within their own
                  countries and markets.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* SERVICE 02 — REMOTE WORKFORCE SOLUTIONS */}
      <section
        id="remote-workforce"
        className="scroll-mt-24 border-y border-slate-200/80 bg-slate-50/70 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="space-y-4 lg:col-span-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#08172E] text-white">
                  <Laptop className="h-5 w-5" />
                </div>
                <div>
                  <span className="font-display text-xs font-bold tracking-widest text-[#355070]">
                    02
                  </span>
                  <h2 className="font-display text-2xl font-bold text-[#0B1D3A] sm:text-3xl">
                    Remote Workforce Solutions
                  </h2>
                </div>
              </div>

              <p className="text-base leading-relaxed text-slate-600">
                We help companies build dedicated international remote teams.
              </p>

              <Button asChild size="lg" className="group mt-2">
                <Link to="/#remote-teams">
                  <span>Explore Workforce</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </div>

            <div className="lg:col-span-7">
              <Card className="border-slate-200/90 bg-white shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg text-[#0B1D3A]">
                    Remote Team Categories
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3.5 sm:grid-cols-2">
                  {SERVICES_PAGE_REMOTE_CATEGORIES.map((category) => (
                    <div
                      key={category}
                      className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/60 px-4 py-3 text-sm font-medium text-[#0B1D3A]"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B4272]" />
                      <span>{category}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICE 03 — BUSINESS EXPANSION */}
      <section
        id="business-expansion"
        className="scroll-mt-24 bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <Card className="border-slate-200/90 bg-white shadow-card">
            <CardHeader className="flex flex-col justify-between gap-6 p-8 sm:flex-row sm:items-center">
              <div className="max-w-2xl space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#08172E] text-white">
                    <Layers className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-display text-xs font-bold tracking-widest text-[#355070]">
                      03
                    </span>
                    <h2 className="font-display text-2xl font-bold text-[#0B1D3A] sm:text-3xl">
                      Business Expansion
                    </h2>
                  </div>
                </div>
                <p className="text-base leading-relaxed text-slate-600">
                  Helping companies enter new markets, set up locally and find
                  business partners.
                </p>
              </div>

              <Button asChild size="lg" className="group shrink-0">
                <Link to="/contact">
                  <span>Discuss your needs</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* FINAL CTA */}
      <FinalCtaBanner
        heading="Ready to discuss your business needs?"
        description="Speak with KENZ Global Partners about recruitment, remote teams, or expanding into new markets."
      />
    </div>
  );
}
