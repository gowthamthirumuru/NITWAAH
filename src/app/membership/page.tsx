import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { MembershipRegistration } from "@/components/membership/MembershipRegistration";

export const metadata: Metadata = {
  title: "Membership & Registration",
  description:
    "Register as a member of NITWAAH — the NIT Warangal Alumni Association Hyderabad Chapter.",
  alternates: {
    canonical: "/membership",
  },
};

export default function MembershipPage() {
  return (
    <div data-membership-page className="bg-white text-[#08152B]">
      <PageHero
        sectionAttr={{ "data-membership-hero": "" }}
        innerClassName="mx-auto max-w-3xl"
        eyebrow="Hyderabad Chapter Enrollment"
        title="Join the Hyderabad Chapter"
        description="Fill out the member registration form below to join NITWAAH. Your submitted details go straight to our chapter inbox for verification and directory onboarding."
      />
      <MembershipRegistration />
    </div>
  );
}
