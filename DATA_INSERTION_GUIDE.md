# NITWAAH Data Insertion Guide (`www.nitwaah.in`)

This platform separates typed chapter content (`src/data/` and `public/images/`) from UI, 3D WebGL, and animation layers so Executive Committee rosters, alumni records, events, and photographs can be updated safely without touching rendering code.

---

## 1. Where Images Live

| Surface | Target Folder | Recommended Aspect Ratio | Notes |
| :--- | :--- | :--- | :--- |
| Editorial Hero & Campus Plates | `public/images/editorial/` | `16:9` or `4:3` | Update paths in `src/data/gallery.ts` / `src/data/events.ts` |
| Alumni & Executive Portraits | `public/images/alumni/` | `3:4` or `1:1` (centered head/shoulders) | Add `photoSrc` (committee) or `portraitSrc` (alumni) |
| Reunion & Gala Gallery Vault | `public/images/gallery/` | `16:9` or `4:3` | Register inside `src/data/gallery.ts` |
| Official NITW Crest & SVG Mark | `public/images/nitw-crest.png` & `src/components/brand/NitwaahCrest.tsx` | PNG / SVG | Used in 3D facade plaque, Navbar, and Footer |

> **Tip:** Whenever `photoSrc` or `portraitSrc` is omitted for an alumnus or committee seat, the UI cleanly displays a crisp avatar icon fallback.

---

## 2. Typed Data & Configuration Files

1. **Brand Copy, Office Address & Pillars** → [`src/data/siteConfig.ts`](src/data/siteConfig.ts)
   - Update `officeAddress`, `hero`, `hyderabadPillars`, `hyderabadCorridors`, and `legacyFacts`.
2. **Executive Committee / Office Bearers** → [`src/data/committee.ts`](src/data/committee.ts)
   - Replace `holderName`, `batchYear`, `branch`, `mandate`, and `photoSrc`. Set `isClientSlot: false`.
3. **Upcoming & Past Hyderabad Events** → [`src/data/events.ts`](src/data/events.ts)
   - Update `dateDisplay`, `venueZone`, `highlights`, and `imageSrc`. Set `isClientSlot: false`.
4. **Alumni Directory** → [`src/data/alumni.ts`](src/data/alumni.ts)
   - Populate verified alumni records (`fullName`, `batchYear`, `branch`, `industry`, `headlineRole`, `bio`, `portraitSrc`) and set `isRepresentativeSlot: false`.
   - Powers the Home WatchOS sphere, the 3D A–Z Directory Book (`src/components/book/OpenBookModal.tsx`), and `/directory`.
5. **Gallery Plates** → [`src/data/gallery.ts`](src/data/gallery.ts)
   - Add high-resolution campus or reunion photographs with `aspect: "16:9"` or `"4:3"` and `isClientSlot: false` so they appear in `EDITORIAL_GALLERY_PLATES`.
6. **Chapter Initiatives** → [`src/data/initiatives.ts`](src/data/initiatives.ts)
   - Update scholarship tracks, relocation desk copy, mentorship pairings, and founder network descriptions.
7. **Branches, Degrees & Hyderabad Zones** → [`src/lib/constants/chapter.ts`](src/lib/constants/chapter.ts)
   - Shared across directory filters, membership form dropdowns, and `/api/membership` validation.

---

## 3. Verifying After Data Changes

After editing files in `src/data/` or adding assets under `public/images/`:

```bash
npm run verify
```

This runs TypeScript type checking, ESLint, unit tests, and the Next.js production build.
