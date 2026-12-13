import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Shield,
} from "lucide-react";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { ALL_SERVICES } from "@/data/siteContent";
import { usePageMeta } from "@/lib/usePageMeta";
import { cn } from "@/lib/utils";

const SERVICE_ICONS = [Compass, Shield, ClipboardCheck, Building2, Clock];

export function ServicesPage() {
  const { hash } = useLocation();

  usePageMeta(
    "Our Services | KENZ Global Partners",
    "Executive search, confidential succession, leadership assessment, football department design and interim leadership for football clubs.",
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
      {/* Dark Navy Page Hero */}
      <section className="relative overflow-hidden border-b border-[#C6A15B]/20 bg-[#070E1C] py-16 text-[#F5F2EA] sm:py-20">
        <div className="kenz-pitch-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative z-10 mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9BC80]">
            <span className="h-[1.5px] w-7 bg-[#C6A15B]" />
            <span>ADVISORY PRACTICE</span>
          </div>

          <h1 className="mt-5 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Our Services
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#F5F2EA]/78 sm:text-[17px]">
            Specialist executive search and leadership advisory for football
            clubs with ambition.
          </p>

          {/* Service Anchor Index */}
          <div className="mt-9 flex flex-wrap gap-2.5 border-t border-[#C6A15B]/20 pt-6">
            {ALL_SERVICES.map((service) => (
              <a
                key={service.id}
                href={`#${service.id}`}
                className="inline-flex items-center gap-2 rounded-sm border border-[#C6A15B]/25 bg-[#0B1426]/90 px-3.5 py-2 text-xs font-medium text-[#F5F2EA]/85 transition-colors hover:border-[#C6A15B] hover:text-[#D9BC80]"
              >
                <span className="font-display font-bold text-[#C6A15B]">
                  {service.number}
                </span>
                <span>{service.title}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Five Services Editorial Bands */}
      <div>
        {ALL_SERVICES.map((service, idx) => {
          const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
          const isCream = idx % 2 === 0 && idx !== ALL_SERVICES.length - 1;
          const isDark = idx === ALL_SERVICES.length - 1;

          return (
            <section
              key={service.id}
              id={service.id}
              className={cn(
                "scroll-mt-24 border-b py-16 sm:py-20",
                isDark
                  ? "relative overflow-hidden border-[#C6A15B]/20 bg-[#0B1426] text-[#F5F2EA]"
                  : isCream
                    ? "border-[#0B1426]/10 bg-[#F5F2EA] text-[#0B1426]"
                    : "border-[#0B1426]/10 bg-white text-[#0B1426]",
              )}
            >
              {isDark && (
                <div className="kenz-pitch-grid pointer-events-none absolute inset-0 opacity-30" />
              )}

              <div className="relative z-10 mx-auto max-w-[1220px] px-5 sm:px-8">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                  {/* Left Index & Title */}
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={cn(
                          "flex h-11 w-11 items-center justify-center rounded-sm border",
                          isDark
                            ? "border-[#C6A15B]/45 bg-[#070E1C] text-[#C2FF47]"
                            : "border-[#C6A15B]/40 bg-[#0B1426] text-[#C6A15B]",
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p
                          className={cn(
                            "text-[11px] font-semibold uppercase tracking-[0.18em]",
                            isDark ? "text-[#D9BC80]" : "text-[#A8843F]",
                          )}
                        >
                          SERVICE {service.number} · {service.focusLabel}
                        </p>
                        <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                          {service.title}
                        </h2>
                      </div>
                    </div>
                  </div>

                  {/* Right Details & Roles */}
                  <div className="space-y-6 lg:col-span-7">
                    <p
                      className={cn(
                        "text-[15.5px] leading-relaxed sm:text-[16.5px]",
                        isDark ? "text-[#F5F2EA]/80" : "text-[#0B1426]/78",
                      )}
                    >
                      {service.description}
                    </p>

                    {service.roles && (
                      <div className="rounded-md border border-[#0B1426]/12 bg-white p-6 shadow-sm">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A8843F]">
                          Key Mandates
                        </p>
                        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                          {service.roles.map((role) => (
                            <li
                              key={role}
                              className="flex items-start gap-2.5 text-sm font-medium text-[#0B1426]"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                              <span>{role}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div>
                      <Link
                        to="/contact"
                        className={cn(
                          "group inline-flex items-center gap-2 rounded-sm px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.13em] transition-colors",
                          isDark
                            ? "bg-[#C6A15B] text-[#070E1C] hover:bg-[#D9BC80]"
                            : "bg-[#0B1426] text-[#F5F2EA] hover:bg-[#16264A]",
                        )}
                      >
                        <span>Discuss this service</span>
                        <ArrowRight
                          className={cn(
                            "h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5",
                            !isDark && "text-[#C6A15B]",
                          )}
                        />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Final CTA */}
      <FinalCtaBanner
        surface="cream"
        eyebrow="DISCREET MANDATES"
        heading="Ready to discuss your football leadership search?"
        description="Every conversation is confidential, whether planning ahead or acting immediately."
        ctaLabel="DISCUSS A SEARCH"
        ctaTo="/contact"
      />
    </div>
  );
}
