import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Layers, Mail, Menu, Users, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  LiquidNavbar,
  NimbusIcons,
  type LiquidNavItem,
} from "@/components/ui/liquid-glass-navbar";

const NAV_ITEMS: (LiquidNavItem & { to: string; end?: boolean })[] = [
  {
    label: "Home",
    to: "/",
    end: true,
    icon: NimbusIcons.home,
    fx: "glow",
  },
  {
    label: "About",
    to: "/about",
    icon: <Users className="h-[17px] w-[17px]" />,
    fx: "pop",
  },
  {
    label: "Services",
    to: "/services",
    icon: <Layers className="h-[17px] w-[17px]" />,
    fx: "spin",
  },
  {
    label: "Contact",
    to: "/contact",
    icon: <Mail className="h-[17px] w-[17px]" />,
    fx: "wave",
  },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const activeIndex = useMemo(() => {
    const idx = NAV_ITEMS.findIndex((item) =>
      item.end ? pathname === item.to : pathname.startsWith(item.to),
    );
    return idx >= 0 ? idx : 0;
  }, [pathname]);

  const handleTalkToUs = () => {
    setMobileOpen(false);
    navigate("/contact");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#08172E]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-[1220px] items-center justify-between px-5 sm:px-8">
        <BrandLogo onClick={() => setMobileOpen(false)} />

        {/* Desktop Liquid Glass Navbar */}
        <div className="hidden lg:flex lg:items-center">
          <LiquidNavbar
            tone="dark"
            compact={false}
            active={activeIndex}
            items={NAV_ITEMS.map((item) => ({
              label: item.label,
              href: item.to,
              icon: item.icon,
              fx: item.fx,
            }))}
            onChange={(index) => {
              const target = NAV_ITEMS[index];
              if (target) {
                navigate(target.to);
              }
            }}
          />
        </div>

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
