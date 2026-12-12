import { HeroSection } from "@/components/home/HeroSection";
import { ChapterServicesSection } from "@/components/home/ChapterServicesSection";
import { DirectorySpotlightSection } from "@/components/home/DirectorySpotlightSection";
import { GalleryScrollSection } from "@/components/home/GalleryScrollSection";
import { CouncilSection } from "@/components/home/CouncilSection";
import { ChapterConnectSection } from "@/components/home/ChapterConnectSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ChapterServicesSection />
      <DirectorySpotlightSection />
      <GalleryScrollSection />
      <CouncilSection />
      <ChapterConnectSection />
    </>
  );
}
