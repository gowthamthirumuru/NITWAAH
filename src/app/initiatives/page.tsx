import type { Metadata } from "next";
import { InitiativesBoard } from "@/components/initiatives/InitiativesBoard";
import { PageHero } from "@/components/layout/PageHero";

export const metadata: Metadata = {
  title: "Chapter Initiatives",
  description:
    "Student scholarships, relocation welcome desk, branch-matched engineering mentorship, and founder networks led by NITWAAH Hyderabad.",
  alternates: {
    canonical: "/initiatives",
  },
};

export default function InitiativesPage() {
  return (
    <div data-initiatives-page className="bg-white text-[#08152B]">
      <PageHero
        sectionAttr={{ "data-initiatives-hero": "" }}
        eyebrow="Chapter Programs"
        title="Chapter Initiatives"
        description="Student scholarships, relocation guidance, peer mentorship, and founder networks led by the Hyderabad Chapter."
      />
      <InitiativesBoard />
    </div>
  );
}
