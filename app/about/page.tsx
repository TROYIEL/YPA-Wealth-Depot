import AboutContent from "@/components/shared/AboutContent";

export const dynamic = "force-dynamic";

export default function AboutPage() {
  return (
    <AboutContent
      subtitle="About Us"
      title="Who We Are"
      description="Learn more about YPA Wealth Depot, our vision, mission, and commitment to empowering members through sustainable financial solutions."
      currentPage="About"
      backgroundImage="/mission.webp"
    />
  );
}
