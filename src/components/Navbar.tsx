import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", to: "/", end: true },
  { label: "About", to: "/about", end: false },
  { label: "Services", to: "/services", end: false },
  { label: "Contact", to: "/contact", end: false },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "relative py-1.5 text-[14.5px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-sm",
      isActive ? "text-white" : "text-slate-300 hover:text-white",
    );

  const handleTalkToUs = () => {
    setMobileOpen(false);
    navigate("/contact");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#08172E]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-[1220px] items-center justify-between px-5 sm:px-8">
        <BrandLogo onClick={() => setMobileOpen(false)} />

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 lg:flex"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={navLinkClass}
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute -bottom-[2px] left-0 right-0 h-[2px] rounded-full bg-white" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right CTA Button preserving existing header appearance */}
        <div className="hidden items-center lg:flex">
          <button
            type="button"
            onClick={handleTalkToUs}
            className="group inline-flex items-center gap-2 rounded-md border border-white/25 bg-[#0F2342]/80 px-4 py-2 text-[13.5px] font-medium text-white shadow-sm transition-all hover:border-white/45 hover:bg-[#16315B] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <span>Talk to us</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-white lg:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#08172E] px-5 pb-6 pt-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-3">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="py-1 text-sm font-medium text-slate-200 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={handleTalkToUs}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-md border border-white/25 bg-[#12284A] px-4 py-2.5 text-sm font-medium text-white"
            >
              <span>Talk to us</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
