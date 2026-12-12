import type { Metadata } from "next";
import { DirectoryExplorer } from "@/components/directory/DirectoryExplorer";
import { PageHero } from "@/components/layout/PageHero";

export const metadata: Metadata = {
  title: "Alumni Directory",
  description:
    "Search and connect with REC Warangal and NIT Warangal alumni across Greater Hyderabad by graduating decade, branch, and neighborhood.",
  alternates: {
    canonical: "/directory",
  },
};

export default function DirectoryPage() {
  return (
    <div data-directory-page className="bg-white text-[#08152B]">
      <PageHero
        sectionAttr={{ "data-directory-hero": "" }}
        eyebrow="Alumni Network"
        title="Alumni Directory"
        description="Search and connect with RECW & NIT Warangal graduates living and working across Greater Hyderabad."
      />
      <DirectoryExplorer />
    </div>
  );
}
