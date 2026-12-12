import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Building2, Mail, UserRound } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { COMMITTEE_SEATS } from "@/data/committee";
import { SITE_CONFIG } from "@/data/siteConfig";

export const metadata: Metadata = {
  title: "About & Executive Council",
  description:
    "Learn about NITWAAH — the Hyderabad regional alumni chapter for REC Warangal and NIT Warangal graduates, office bearers, and chapter office.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  const leadershipSeats = COMMITTEE_SEATS.slice(0, 3);

  return (
    <div data-about-page className="bg-white text-[#08152B]">
      <PageHero
        sectionAttr={{ "data-about-hero": "" }}
        innerClassName="max-w-4xl"
        eyebrow="About Us"
        title="About NITWAAH"
        description="The Hyderabad regional chapter for alumni of REC Warangal and NIT Warangal, fostering fellowship, mentorship, and community support across the city."
      />

      <section data-about-mandate className="py-10 sm:py-14">
        <div className="nit-wrap">
          <div className="grid grid-cols-1 items-start gap-8 rounded-3xl border border-[#2563A8]/12 bg-[#F7FBFF] p-6 shadow-[0_12px_32px_-16px_rgba(37,99,168,0.12)] sm:p-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/80 shadow-sm">
                <Image
                  src="/images/editorial/nitw-main-building.jpg"
                  alt="NIT Warangal Main Administrative Building"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="space-y-5 lg:col-span-7">
              <div>
                <h2 className="font-serif text-2xl text-[#08152B] sm:text-3xl">Who We Are</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#42556E] sm:text-base">
                  Founded by alumni settled across Hyderabad and Secunderabad, NITWAAH brings
                  together graduates from every era of the institute—from early 1960s RECW pioneer
                  batches to recent graduating classes—through annual gatherings, peer mentorship,
                  and student support initiatives.
                </p>
              </div>

              <ul className="space-y-2 border-t border-[#2563A8]/10 pt-4 text-sm text-[#334155]">
                <li>• Multi-batch alumni networking &amp; annual Hyderabad chapter meetups</li>
                <li>• Relocation support and career guidance for graduates new to the city</li>
                <li>• Merit student scholarships and campus mentoring for NIT Warangal</li>
              </ul>

              <div className="grid grid-cols-1 gap-4 border-t border-[#2563A8]/10 pt-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5 text-sm">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563A8]" aria-hidden="true" />
                  <div>
                    <div className="font-medium text-[#08152B]">Chapter Office</div>
                    <div className="text-xs text-[#5B6D87]">
                      {SITE_CONFIG.officeAddress.district}, {SITE_CONFIG.officeAddress.city}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-sm">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#2563A8]" aria-hidden="true" />
                  <div>
                    <div className="font-medium text-[#08152B]">Secretariat</div>
                    <a
                      href={`mailto:${SITE_CONFIG.officeAddress.contactEmail}`}
                      className="text-xs text-[#2563A8] hover:underline"
                    >
                      {SITE_CONFIG.officeAddress.contactEmail}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section data-about-council className="py-12 pb-20 sm:py-16 sm:pb-24">
        <div className="nit-wrap">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#2563A8]/10 pb-6 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-serif text-3xl text-[#08152B] sm:text-4xl">
                Office Bearers &amp; Council Chairs
              </h2>
            </div>

            <Link
              href="/directory"
              data-about-directory-cta
              className="inline-flex items-center gap-2 self-start rounded-full border border-[#2563A8]/18 bg-[#F3F8FD] px-5 py-2.5 text-xs font-semibold text-[#2563A8] transition-colors hover:bg-[#2563A8] hover:text-white sm:self-auto"
            >
              <span>Browse Alumni Directory</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {leadershipSeats.map((seat) => (
              <article
                key={seat.id}
                data-about-seat={seat.id}
                className="overflow-hidden rounded-2xl border border-[#2563A8]/12 bg-[#F7FBFF] p-3.5 shadow-[0_12px_30px_-16px_rgba(37,99,168,0.16)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/85 bg-[linear-gradient(155deg,#FFFFFF_0%,#EBF5FE_55%,#D8ECFD_100%)]">
                  {seat.photoSrc ? (
                    <Image
                      src={seat.photoSrc}
                      alt={seat.holderName}
                      fill
                      sizes="(max-width: 768px) 92vw, 380px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white bg-white/85 shadow-sm">
                        <UserRound
                          className="h-9 w-9 text-[#1A4D8F]"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="px-2 pt-4 pb-1">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D96B27]">
                    {seat.isClientSlot ? seat.tenure : seat.roleTitle}
                  </div>
                  <h3 className="mt-1 font-serif text-2xl text-[#08152B]">
                    {seat.isClientSlot ? seat.roleTitle : seat.holderName}
                  </h3>
                  <div className="mt-2.5 border-t border-[#2563A8]/10 pt-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#5B6D87]">
                    {seat.batchYear} {seat.branch} · {seat.hyderabadZone}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
