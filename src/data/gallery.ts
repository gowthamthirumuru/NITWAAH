import { type GalleryPlate } from "@/types/alumni";

/**
 * CLIENT DATA SLOT:
 * Combines our NITW Main Building photograph, campus colonnades,
 * Hyderabad twilight skyline, and Kakatiya arch archive plates.
 */
export const GALLERY_PLATES: GalleryPlate[] = [
  {
    id: "gal-nitw-main",
    title: "NIT Warangal Main Administrative Building · Sunlit Elevation",
    eraTag: "WARANGAL CAMPUS LANDMARK",
    category: "Campus Heritage",
    aspect: "16:9",
    imageSrc: "/images/editorial/nitw-main-building.jpg",
    isClientSlot: false,
  },
  {
    id: "gal-campus-colonnade",
    title: "Academic Colonnade & Banyan Quadrangle",
    eraTag: "WARANGAL HERITAGE · 1959",
    category: "Campus Heritage",
    aspect: "4:3",
    imageSrc: "/images/editorial/warangal-campus-1959.jpg",
    isClientSlot: false,
  },
  {
    id: "gal-durgam-twilight",
    title: "Durgam Cheruvu & HITEC Corridor Twilight",
    eraTag: "HYDERABAD CHAPTER",
    category: "Hyderabad Skyline",
    aspect: "16:9",
    imageSrc: "/images/editorial/hyderabad-dusk-corridor.jpg",
    isClientSlot: false,
  },
  {
    id: "gal-arch-study",
    title: "Kakatiya Arch & Pavilion Study",
    eraTag: "NITWAAH HERITAGE ARCHIVE",
    category: "Campus Heritage",
    aspect: "4:3",
    imageSrc: "/images/editorial/hero-arch-plate.jpg",
    isClientSlot: false,
  },
  {
    id: "gal-slot-reunion",
    title: "Chapter Photo Vault · Founders' Day Gala Slot",
    eraTag: "CLIENT GALLERY SLOT",
    category: "Chapter Archive",
    aspect: "4:3",
    imageSrc: "/images/editorial/nitw-main-building.jpg",
    isClientSlot: true,
  },
  {
    id: "gal-slot-jubilee",
    title: "Chapter Photo Vault · Jubilee Convocation Slot",
    eraTag: "CLIENT GALLERY SLOT",
    category: "Chapter Archive",
    aspect: "4:3",
    imageSrc: "/images/editorial/warangal-campus-1959.jpg",
    isClientSlot: true,
  },
];

/**
 * Curated active photography plates displayed across the home gallery marquee and `/gallery`.
 */
export const EDITORIAL_GALLERY_PLATES: GalleryPlate[] = GALLERY_PLATES.filter(
  (plate) => Boolean(plate.imageSrc) && !plate.isClientSlot
);
