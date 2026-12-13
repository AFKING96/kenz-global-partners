import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { BrandLogo } from "@/components/BrandLogo";
import { cn } from "@/lib/utils";

interface NavDestination {
  label: string;
  to: string;
  end?: boolean;
}

const NAV_ITEMS: NavDestination[] = [
  { label: "HOME", to: "/", end: true },
  { label: "SERVICES", to: "/services" },
  { label: "FOR EXECUTIVES", to: "/executives" },
  { label: "ABOUT", to: "/about" },
  { label: "CONTACT", to: "/contact" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (item: NavDestination) =>
    item.end ? pathname === item.to : pathname.startsWith(item.to);

  const handleDiscussSearch = () => {
    setMobileOpen(false);
    navigate("/contact");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#C6A15B]/20 bg-[#070E1C]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1220px] items-center justify-between gap-4 px-5 sm:px-8">
        <BrandLogo onClick={() => setMobileOpen(false)} />

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex xl:gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-2 text-[11.5px] font-semibold uppercase tracking-[0.15em] transition-colors duration-200 focus:outline-none focus-visible:text-[#D9BC80]",
                  active
                    ? "text-[#F5F2EA]"
                    : "text-[#F5F2EA]/65 hover:text-[#F5F2EA]",
                )}
              >
                <span>{item.label}</span>
                {active && (
                  <motion.span
                    layoutId="kenz-nav-underline"
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C6A15B]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Primary Gold CTA */}
        <div className="hidden items-center lg:flex">
          <button
            type="button"
            onClick={handleDiscussSearch}
            className="group inline-flex items-center gap-2 rounded-sm bg-[#C6A15B] px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#070E1C] shadow-sm transition-colors duration-200 hover:bg-[#D9BC80] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070E1C]"
          >
            <span>DISCUSS A SEARCH</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#C6A15B]/30 bg-[#0B1426] text-[#F5F2EA] transition-colors hover:border-[#C6A15B]/60 lg:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-t border-[#C6A15B]/20 bg-[#070E1C] lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto flex max-w-[1220px] flex-col gap-1 px-5 pb-6 pt-4 sm:px-8"
            >
              {NAV_ITEMS.map((item) => {
                const active = isActive(item);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center justify-between border-l-2 px-3 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors",
                      active
                        ? "border-[#C6A15B] bg-[#0B1426] text-[#F5F2EA]"
                        : "border-transparent text-[#F5F2EA]/70 hover:bg-[#0B1426]/60 hover:text-[#F5F2EA]",
                    )}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C2FF47]" />
                    )}
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={handleDiscussSearch}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#C6A15B] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#070E1C] transition-colors hover:bg-[#D9BC80]"
              >
                <span>DISCUSS A SEARCH</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
