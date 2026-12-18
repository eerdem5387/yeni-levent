import Link from "next/link";
import { ExportExcelButton } from "@/components/admin/ExportExcelButton";
import {
  AdminBadge,
  AdminEmptyState,
  AdminGhostButton,
  AdminPageHeader,
  AdminRecordCard,
} from "@/components/admin/ui";
import { formatPhoneDisplay } from "@/lib/form-guards";
import { buildLevelTestWhere } from "@/lib/level-test/admin";
import { formatScore, levelBands, levelTestInfo } from "@/lib/level-test/config";
import { prisma } from "@/lib/prisma";
import { deleteLevelTestEntry } from "../actions";

function formatDuration(seconds: number | null) {
  if (seconds == null) return "";
  const m = Math.floor(seconds / 60);
  return `${m} dk ${seconds % 60} sn`;
}

export default async function AdminLevelTestPage({
  searchParams,
}: {
  searchParams: Promise<{ seviye?: string; q?: string }>;
}) {
  const { seviye, q } = await searchParams;
  const where = buildLevelTestWhere({ seviye, q });

  const [entries, total, grouped, incomplete] = await Promise.all([
    prisma.levelTestEntry.findMany({ where, orderBy: { createdAt: "desc" }, take: 500 }),
    prisma.levelTestEntry.count(),
    prisma.levelTestEntry.groupBy({ by: ["level"], _count: { _all: true } }),
    prisma.levelTestEntry.count({ where: { status: "started" } }),
  ]);

  const counts = new Map(grouped.map((g) => [g.level, g._count._all]));
  const exportQuery = new URLSearchParams();
  if (seviye) exportQuery.set("seviye", seviye);
  if (q) exportQuery.set("q", q);

  const filterHref = (value?: string) => {
    const params = new URLSearchParams();
    if (value) params.set("seviye", value);
    if (q) params.set("q", q);
    const s = params.toString();
    return s ? `/admin/seviye-tespit?${s}` : "/admin/seviye-tespit";
  };

  const chips = [
    { value: undefined, label: "Tümü", count: total },
    ...levelBands.map((b) => ({ value: b.code, label: b.code, count: counts.get(b.code) ?? 0 })),
    { value: "yarim", label: "Yarım kalan", count: incomplete },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Seviye Tespit Sınavı"
        description={`${levelTestInfo.language} · ${total} katılımcı · Sınav sayfası: /seviye-tespit`}
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/seviye-tespit/sorular"
              className="inline-flex items-center gap-2 rounded-xl border border-[#d0dae9] bg-white px-4 py-2.5 text-sm font-semibold text-[#082a5e] transition hover:border-[#1363df]/40 hover:text-[#1363df]"
            >
              Soruları Düzenle
            </Link>
            <ExportExcelButton
              href={`/api/admin/export/level-test${exportQuery.size ? `?${exportQuery}` : ""}`}
              label="Excel İndir"
            />
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {chips.map((chip) => {
          const active = (seviye ?? undefined) === chip.value;
          return (
            <Link
              key={chip.label}
              href={filterHref(chip.value)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-[#1363df] bg-[#1363df] text-white"
                  : "border-[#d0dae9] bg-white text-[#39557e] hover:border-[#1363df]/40"
              }`}
            >
              {chip.label} <span className="opacity-70">({chip.count})</span>
            </Link>
          );
        })}
        <form className="ml-auto flex gap-2" action="/admin/seviye-tespit">
          {seviye && <input type="hidden" name="seviye" value={seviye} />}
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="İsim, okul veya telefon ara"
            className="w-56 rounded-lg border border-[#d0dae9] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1363df]"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#082a5e] px-3 py-1.5 text-xs font-semibold text-white"
          >
            Ara
          </button>
        </form>
      </div>

      {entries.length === 0 ? (
        <AdminEmptyState
          title="Kayıt bulunamadı"
          description="Fuar standında sınava giren öğrenciler burada listelenir."
        />
      ) : (
        <div className="space-y-4">
          {entries.map((e) => (
            <AdminRecordCard key={e.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-[#082a5e]">{e.studentName}</h2>
                    {e.status === "completed" ? (
                      <>
                        <AdminBadge tone="info">
                          {e.level} · {e.levelLabel}
                        </AdminBadge>
                        <AdminBadge tone="success">
                          {e.correctCount}/{e.totalQuestions} doğru · {formatScore(e.score ?? 0)} puan
                        </AdminBadge>
                      </>
                    ) : (
                      <AdminBadge tone="warn">Sınav yarım kaldı</AdminBadge>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[#39557e]">{e.school}</p>
                </div>
                <div className="text-right text-xs text-[#39557e]/80">
                  <time>
                    {new Date(e.createdAt).toLocaleString("tr-TR", {
                      timeZone: "Europe/Istanbul",
                    })}
                  </time>
                  {e.durationSeconds != null && (
                    <p className="mt-1">Süre: {formatDuration(e.durationSeconds)}</p>
                  )}
                </div>
              </div>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                {(
                  [
                    ["Anne", e.motherName, e.motherPhone],
                    ["Baba", e.fatherName, e.fatherPhone],
                  ] as const
                ).map(([label, name, phone]) => (
                  <div key={label} className="rounded-xl bg-[#f4f7fb] px-4 py-3">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#39557e]/80">
                      {label}
                    </dt>
                    <dd className="mt-1 text-[#082a5e]">
                      {name || <span className="text-[#39557e]/60">—</span>}
                      {phone && (
                        <a
                          href={`tel:${phone}`}
                          className="ml-2 font-medium text-[#1363df] hover:underline"
                        >
                          {formatPhoneDisplay(phone)}
                        </a>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 flex flex-wrap gap-2">
                <form action={deleteLevelTestEntry}>
                  <input type="hidden" name="id" value={e.id} />
                  <AdminGhostButton tone="danger">Sil</AdminGhostButton>
                </form>
              </div>
            </AdminRecordCard>
          ))}
        </div>
      )}
    </div>
  );
}
