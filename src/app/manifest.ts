import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NIT Warangal Alumni Association · Hyderabad Chapter (NITWAAH)",
    short_name: "NITWAAH",
    description:
      "Official digital home for REC Warangal and NIT Warangal alumni across Greater Hyderabad.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2563a8",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
