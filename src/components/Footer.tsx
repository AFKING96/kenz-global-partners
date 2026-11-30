import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export function Footer() {
  return (
    <footer className="bg-[#061326] text-slate-300">
      <div className="mx-auto max-w-[1220px] px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4 lg:col-span-2">
            <BrandLogo />
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              KENZ Global Partners helps businesses grow through recruitment,
              remote workforce solutions, and business expansion.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="transition-colors hover:text-white"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/services"
                  className="transition-colors hover:text-white"
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="transition-colors hover:text-white"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white">
              Services
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/services#recruitment"
                  className="transition-colors hover:text-white"
                >
                  Recruitment
                </Link>
              </li>
              <li>
                <Link
                  to="/services#remote-workforce"
                  className="transition-colors hover:text-white"
                >
                  Remote Workforce Solutions
                </Link>
              </li>
              <li>
                <Link
                  to="/services#business-expansion"
                  className="transition-colors hover:text-white"
                >
                  Business Expansion
                </Link>
              </li>
            </ul>
            <Link
              to="/contact"
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-white hover:text-sky-300"
            >
              <span>Talk to us</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} KENZ Global Partners. All rights reserved.</p>
          <p>KENZ Global Partners</p>
        </div>
      </div>
    </footer>
  );
}
