import { Link } from "react-router-dom";
import { ArrowRight, Laptop, Layers, Users } from "lucide-react";
import { motion } from "motion/react";
import { WHAT_WE_DO_SERVICES } from "@/data/siteContent";

const CARD_ICONS = {
  users: Users,
  laptop: Laptop,
  layers: Layers,
};

export function ServiceCardsStrip() {
  return (
    <section
      aria-label="What we do"
      className="relative z-20 -mt-12 px-5 sm:-mt-14 sm:px-8"
    >
      <div className="mx-auto grid max-w-[1220px] gap-5 md:grid-cols-3 lg:gap-6">
        {WHAT_WE_DO_SERVICES.map((service, index) => {
          const Icon = CARD_ICONS[service.iconName];
          return (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: 0.2 + index * 0.08,
                ease: "easeOut",
              }}
              whileHover={{ y: -4 }}
            >
              <Link
                to={`/services#${service.id}`}
                className="group flex h-full items-start gap-4 rounded-[10px] border border-slate-200/80 bg-white px-5 py-5 shadow-card transition-shadow hover:shadow-xl sm:px-6"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center pt-0.5 text-[#1B4272] transition-transform duration-200 group-hover:scale-105">
                  <Icon className="h-7 w-7 stroke-[1.45]" />
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-[15.5px] font-bold leading-snug text-[#0B1D3A]">
                    {service.title}
                  </h2>
                  <p className="mt-1 text-[13px] leading-[1.5] text-slate-600">
                    {service.description}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0E264A]">
                    <span>Learn more</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
