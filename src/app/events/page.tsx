import type { Metadata } from "next";
import { EventsCalendar } from "@/components/events/EventsCalendar";

export const metadata: Metadata = {
  title: "Chapter Events & Conclaves",
  description:
    "Annual Founders' Day galas, family socials, startup entrepreneurship conclaves, and mentorship mixers hosted by NITWAAH in Hyderabad.",
  alternates: {
    canonical: "/events",
  },
};

export default function EventsPage() {
  return <EventsCalendar />;
}
