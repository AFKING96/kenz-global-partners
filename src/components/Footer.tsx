import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-[#C6A15B]/20 bg-[#070E1C] text-[#F5F2EA]/80">
      <div className="mx-auto max-w-[1220px] px-5 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <BrandLogo compactSubtext />
            <p className="max-w-md text-sm leading-relaxed text-[#F5F2EA]/68">
              The people behind winning clubs. Confidential executive search and
              leadership advisory for ambitious football clubs and ownership
              groups.
            </p>
            <div className="pt-2">
              <Link
                to="/contact"
                className="group inline-flex items-center gap-2 rounded-sm border border-[#C6A15B]/45 bg-[#0B1426] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F2EA] transition-colors hover:border-[#C6A15B] hover:bg-[#101C35]"
              >
                <span>Discuss a Search</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#C6A15B] transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h4 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C6A15B]">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-[#F5F2EA]/75 transition-colors hover:text-[#F5F2EA]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/services"
                  className="text-[#F5F2EA]/75 transition-colors hover:text-[#F5F2EA]"
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  to="/executives"
                  className="text-[#F5F2EA]/75 transition-colors hover:text-[#F5F2EA]"
                >
                  For Executives
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-[#F5F2EA]/75 transition-colors hover:text-[#F5F2EA]"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-[#F5F2EA]/75 transition-colors hover:text-[#F5F2EA]"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h4 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C6A15B]">
              Selected Services
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/services#executive-search"
                  className="text-[#F5F2EA]/75 transition-colors hover:text-[#F5F2EA]"
                >
                  Executive Search
                </Link>
              </li>
              <li>
                <Link
                  to="/services#confidential-succession"
                  className="text-[#F5F2EA]/75 transition-colors hover:text-[#F5F2EA]"
                >
                  Confidential Succession
                </Link>
              </li>
              <li>
                <Link
                  to="/services#leadership-assessment"
                  className="text-[#F5F2EA]/75 transition-colors hover:text-[#F5F2EA]"
                >
                  Leadership Assessment
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#C6A15B]/15 pt-6 text-xs text-[#F5F2EA]/55 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} KENZ Global Partners. All rights
            reserved.
          </p>
          <p className="uppercase tracking-[0.16em] text-[#C6A15B]/80">
            Football Executive Search
          </p>
        </div>
      </div>
    </footer>
  );
}
