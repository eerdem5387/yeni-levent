import Image from "next/image";
import { EducatorsSection } from "@/components/site/EducatorsSection";
import {
  ConceptGrid,
  ConceptPlusCta,
  HiringBanners,
  HomeEvents,
  HomeGallery,
  JobsCta,
  RankingsGrid,
} from "@/components/site/HomeSections";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  const events = await prisma.event.findMany({
    where: { published: true },
    orderBy: { eventDate: "desc" },
    take: 3,
  });

  return (
    <>
      <HiringBanners />

      <section className="bg-[#0a2a8a]">
        <div className="mx-auto max-w-[1320px] px-0 sm:px-5 md:px-8 sm:pt-6">
          <a
            href="https://basvuru.leventokullari.com"
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <Image
              src="/banners/levent-bursluluk.png"
              alt="Levent College Bursluluk Sınavı – 9-10 Ocak 2027. Ortaokul 4-5-6-7, Lise 8-9-10. Üç kat daha fazla burs, erken kayıtta inanılmaz fiyatlar."
              width={1920}
              height={1080}
              className="h-auto w-full sm:rounded-2xl"
              priority
              sizes="(max-width: 1320px) 100vw, 1320px"
            />
          </a>
        </div>
        <div className="flex justify-center px-4 py-8 sm:py-10">
          <a
            href="https://basvuru.leventokullari.com"
            target="_blank"
            rel="noopener noreferrer"
            className="bursluluk-cta inline-flex items-center gap-3 rounded-full border-4 border-white px-7 py-4 text-center font-[family-name:var(--font-display)] text-lg font-extrabold uppercase tracking-wide text-white shadow-2xl transition-transform hover:scale-105 sm:px-12 sm:py-5 sm:text-2xl lg:text-3xl"
          >
            Bursluluk Sınavı Başvurusu için Tıklayın
            <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>
      </section>

      <RankingsGrid />
      <HomeGallery />
      <ConceptPlusCta />
      <EducatorsSection />
      <JobsCta />
      <ConceptGrid />

      <section className="bg-white">
        <div className="mx-auto max-w-[1320px] px-4 pt-14 sm:px-5 sm:pt-16 md:px-8">
          <p className="text-sm font-medium text-[#1363df]">
            Her Zaman Takip Etmek İsteyeceğiniz
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#082a5e] md:text-4xl">
            Levent College Haber &amp; Etkinlikler
          </h2>
          <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[#39557e] sm:text-base">
            Okulumuzda, öğrencilerimizle birlikte gerçekleştirilen bilimsel ve
            teknolojik projelerin gelişim sürecini, gezi programlarımıza ve
            bursluluk sınavlarımıza ilişkin duyuruları buradan takip edebilirsiniz.
          </p>
        </div>
        <HomeEvents events={events} hideHeader />
      </section>
    </>
  );
}
