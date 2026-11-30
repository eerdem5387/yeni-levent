import Link from "next/link";
import { PageHero } from "@/components/site/HomeSections";
import { siteContact } from "@/lib/contact";

export type LegalSection = { title: string; paragraphs?: string[]; items?: string[] };

const LINKS = [
  { href: "/gizlilik-politikasi", label: "Gizlilik Politikası" },
  { href: "/kvkk-aydinlatma-metni", label: "KVKK Aydınlatma Metni" },
  { href: "/uygulama-destek", label: "Uygulama Desteği" },
];

export function LegalPage({
  eyebrow,
  title,
  description,
  updatedAt,
  sections,
  current,
}: {
  eyebrow: string;
  title: string;
  description: string;
  updatedAt?: string;
  sections: LegalSection[];
  current: string;
}) {
  return (
    <div>
      <PageHero eyebrow={eyebrow} title={title} description={description} />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-5 sm:py-14 md:px-8">
        {updatedAt ? <p className="text-sm text-muted">Son güncelleme: {updatedAt}</p> : null}
        {sections.map((section, index) => (
          <section key={section.title} className="mt-8">
            <h2 className="font-[family-name:var(--font-display)] text-xl text-navy sm:text-2xl">
              {index + 1}. {section.title}
            </h2>
            {section.paragraphs?.map((text) => (
              <p key={text} className="mt-3 text-base leading-relaxed text-muted">
                {text}
              </p>
            ))}
            {section.items ? (
              <ul className="mt-3 list-disc space-y-2 pl-6 text-base leading-relaxed text-muted">
                {section.items.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <section className="mt-10 border border-line bg-white p-5 sm:p-6">
          <h2 className="font-[family-name:var(--font-display)] text-lg text-navy">İletişim</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
            {siteContact.address}
            <br />
            <a href="tel:+904642171555" className="text-primary hover:underline">
              {siteContact.phone}
            </a>
            {" · "}
            <a href={`mailto:${siteContact.email}`} className="break-all text-primary hover:underline">
              {siteContact.email}
            </a>
          </p>
        </section>

        <nav aria-label="İlgili sayfalar" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {LINKS.filter((link) => link.href !== current).map((link) => (
            <Link key={link.href} href={link.href} className="py-1 text-primary hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
