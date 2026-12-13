import { HeroSection } from "@/components/HeroSection";
import { HomeSections } from "@/components/HomeSections";
import { usePageMeta } from "@/lib/usePageMeta";

export function HomePage() {
  usePageMeta(
    "KENZ Global Partners | Football Executive Search",
    "Confidential executive search for football clubs: sporting directors, technical directors, heads of recruitment and academy directors.",
  );

  return (
    <>
      <HeroSection />
      <HomeSections />
    </>
  );
}
