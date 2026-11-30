import { HeroSection } from "@/components/HeroSection";
import { HomeSections } from "@/components/HomeSections";
import { ServiceCardsStrip } from "@/components/ServiceCardsStrip";
import { usePageMeta } from "@/lib/usePageMeta";

export function HomePage() {
  usePageMeta(
    "KENZ Global Partners | Discover the talent. Expand the world.",
    "We help companies hire, build remote teams and enter new markets.",
  );

  return (
    <>
      <HeroSection />
      <ServiceCardsStrip />
      <HomeSections />
    </>
  );
}
