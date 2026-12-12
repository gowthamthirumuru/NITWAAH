import type { Metadata } from "next";
import { GalleryVault } from "@/components/gallery/GalleryVault";

export const metadata: Metadata = {
  title: "Chapter Gallery",
  description:
    "Landmarks, campus architecture, and chapter photographs from NIT Warangal and the Hyderabad alumni community.",
  alternates: {
    canonical: "/gallery",
  },
};

export default function GalleryPage() {
  return <GalleryVault />;
}
