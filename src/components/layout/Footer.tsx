import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NitwaahCrest } from "@/components/brand/NitwaahCrest";
import { SITE_CONFIG } from "@/data/siteConfig";

export function Footer() {
  return (
    <footer
      data-site-footer
      className="relative overflow-hidden bg-[linear-gradient(180deg,#FFFFFF_0%,#F1F7FE_28%,#E2EFFD_62%,#D9ECFD_100%)] text-[#08152B]"
    >
      {/* Celestial Sky Light Orbs & Pearl Blooms Behind Footer Glass Dock */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[12%] left-[6%] h-[360px] w-[480px] rounded-full bg-[#4B97E0]/20 blur-[110px]" />
        <div className="absolute top-[28%] left-1/2 h-[320px] w-[540px] -translate-x-1/2 rounded-full bg-white/80 blur-[95px]" />
        <div className="absolute bottom-[8%] right-[6%] h-[380px] w-[500px] rounded-full bg-[#2563A8]/18 blur-[110px]" />
      </div>

      <div className="nit-wrap relative z-10 pt-10 pb-8 sm:pt-14 sm:pb-10">
        {/* Frosted Liquid Glass Footer Shell */}
        <div
          data-footer-glass
          className="rounded-[30px] border border-white/85 bg-white/56 p-7 shadow-[0_22px_56px_-18px_rgba(37,99,168,0.18),0_2px_10px_-2px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.98),inset_0_-1px_0_rgba(255,255,255,0.45)] backdrop-blur-2xl sm:p-10 lg:p-12"
        >
          {/* Top Brand Identity & Action Pills */}
          <div className="grid grid-cols-1 items-end gap-8 border-b border-[#2563A8]/12 pb-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex items-center gap-3">
                <NitwaahCrest size={40} />
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#D96B27]">
                  {SITE_CONFIG.shortAcronym} · {SITE_CONFIG.domain}
                </span>
              </div>
              <h2 className="font-serif text-3xl leading-[1.08] tracking-tight text-[#08152B] sm:text-5xl">
                {SITE_CONFIG.brandTitle}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[#42556E] sm:text-base">
                Regional alumni chapter for graduates of RECW (1959–2002) and NIT Warangal
                living, mentoring, and leading across Greater Hyderabad.
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 lg:col-span-5 lg:items-end">
              <Link
                href="/membership"
                data-footer-cta-primary
                className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#08152B] px-7 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-[0_12px_28px_-6px_rgba(8,21,43,0.42)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#13294B] hover:shadow-[0_16px_32px_-6px_rgba(8,21,43,0.48)]"
              >
                <span>Join Hyderabad Chapter</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={SITE_CONFIG.parentPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-footer-cta-secondary
                className="inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/64 px-4 py-2 text-xs font-medium text-[#0F274A] shadow-[0_8px_20px_-6px_rgba(37,99,168,0.18),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white/88 hover:text-[#2563A8]"
              >
                <span>Visit Central NITW Portal (alumni.nitw.ac.in)</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#2563A8]" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Symmetrical 3-Column Navigation & Secretariat Grid */}
          <div className="grid grid-cols-1 gap-8 pt-10 sm:grid-cols-3 lg:gap-12">
            <div className="space-y-3.5">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D96B27]">
                Explore
              </h3>
              <ul className="space-y-2.5 text-sm text-[#42556E]">
                <li>
                  <Link href="/about" className="transition-colors hover:text-[#1D4F91]">
                    About &amp; Executive Council
                  </Link>
                </li>
                <li>
                  <Link href="/events" className="transition-colors hover:text-[#1D4F91]">
                    Events &amp; Conclaves
                  </Link>
                </li>
                <li>
                  <Link href="/directory" className="transition-colors hover:text-[#1D4F91]">
                    Hyderabad Alumni Directory
                  </Link>
                </li>
                <li>
                  <Link href="/gallery" className="transition-colors hover:text-[#1D4F91]">
                    Campus &amp; Chapter Gallery
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3.5">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D96B27]">
                Participate
              </h3>
              <ul className="space-y-2.5 text-sm text-[#42556E]">
                <li>
                  <Link href="/membership" className="transition-colors hover:text-[#1D4F91]">
                    Membership &amp; Digital Pass
                  </Link>
                </li>
                <li>
                  <Link href="/initiatives" className="transition-colors hover:text-[#1D4F91]">
                    Scholarships &amp; Relocation Desk
                  </Link>
                </li>
                <li>
                  <a
                    href={SITE_CONFIG.parentPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#1D4F91]"
                  >
                    <span>alumni.nitw.ac.in</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_CONFIG.centralAssociationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#1D4F91]"
                  >
                    <span>www.nitwaa.in</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3.5">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D96B27]">
                Hyderabad Chapter
              </h3>
              <p className="text-sm leading-relaxed text-[#42556E]">
                {SITE_CONFIG.officeAddress.district}
                <br />
                {SITE_CONFIG.officeAddress.city}
              </p>
              <p className="text-xs text-[#5B6D87]">{SITE_CONFIG.officeAddress.note}</p>
              <a
                href={`mailto:${SITE_CONFIG.officeAddress.contactEmail}`}
                className="inline-block font-mono text-xs font-medium text-[#1D4F91] transition-colors hover:text-[#D96B27]"
              >
                {SITE_CONFIG.officeAddress.contactEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Subtle Gradient-Faded Monumental Horizon Signature */}
        <div className="mt-10 overflow-hidden sm:mt-12">
          <div
            data-footer-watermark
            aria-hidden="true"
            className="select-none bg-gradient-to-b from-[rgba(29,79,145,0.26)] via-[rgba(37,99,168,0.16)] to-[rgba(37,99,168,0.05)] bg-clip-text text-center font-serif text-[clamp(3.1rem,11.6vw,10.25rem)] leading-[0.88] tracking-[-0.03em] text-transparent"
          >
            NITWAAH.IN
          </div>
        </div>
      </div>
    </footer>
  );
}
