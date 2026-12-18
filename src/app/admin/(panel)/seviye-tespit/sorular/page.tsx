import Link from "next/link";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import {
  AdminBadge,
  AdminEmptyState,
  AdminGhostButton,
  AdminPageHeader,
  AdminRecordCard,
} from "@/components/admin/ui";
import { prisma } from "@/lib/prisma";
import { deleteLevelTestQuestion, moveLevelTestQuestion } from "../../actions";

const LETTERS = ["A", "B", "C", "D", "E"];

export default async function LevelTestQuestionsPage() {
  const questions = await prisma.levelTestQuestion.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Sınav Soruları"
        description={`${questions.length} soru · Öğrenciler soruları bu sırayla görür.`}
        action={
          <Link
            href="/admin/seviye-tespit/sorular/yeni"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1363df] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2494e4]"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Yeni Soru
          </Link>
        }
      />

      <div className="flex flex-wrap gap-3 text-sm">
        <Link href="/admin/seviye-tespit" className="font-medium text-[#1363df] hover:underline">
          ← Sınav sonuçlarına dön
        </Link>
        <a
          href="/seviye-tespit"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-[#1363df] hover:underline"
        >
          Sınav sayfasını aç ↗
        </a>
      </div>

      {questions.length === 0 ? (
        <AdminEmptyState
          title="Henüz soru yok"
          description="Soru eklenene kadar sınav sayfası öğrencilere “Sınav hazırlanıyor” mesajı gösterir."
        />
      ) : (
        <div className="space-y-3">
          {questions.map((q, i) => (
            <AdminRecordCard key={q.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#082a5e]">
                      {i + 1}.
                    </span>
                    <AdminBadge tone="success">Cevap: {LETTERS[q.answer]}</AdminBadge>
                    <AdminBadge>{q.options.length} şık</AdminBadge>
                    {q.passage && <AdminBadge tone="info">Paragraflı</AdminBadge>}
                  </div>
                  {q.instruction && (
                    <p className="mt-2 text-xs text-[#39557e]/80">{q.instruction}</p>
                  )}
                  <p className="mt-1 line-clamp-2 whitespace-pre-line text-sm text-[#082a5e]">
                    {q.prompt}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <form action={moveLevelTestQuestion}>
                    <input type="hidden" name="id" value={q.id} />
                    <input type="hidden" name="direction" value="up" />
                    <button
                      type="submit"
                      disabled={i === 0}
                      aria-label="Yukarı taşı"
                      className="rounded-lg border border-[#d0dae9] bg-white p-1.5 text-[#082a5e] disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                  </form>
                  <form action={moveLevelTestQuestion}>
                    <input type="hidden" name="id" value={q.id} />
                    <input type="hidden" name="direction" value="down" />
                    <button
                      type="submit"
                      disabled={i === questions.length - 1}
                      aria-label="Aşağı taşı"
                      className="rounded-lg border border-[#d0dae9] bg-white p-1.5 text-[#082a5e] disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </form>
                  <Link
                    href={`/admin/seviye-tespit/sorular/${q.id}`}
                    className="inline-flex items-center rounded-lg border border-[#d0dae9] bg-white px-3 py-1.5 text-xs font-semibold text-[#082a5e] hover:border-[#1363df]/40 hover:text-[#1363df]"
                  >
                    Düzenle
                  </Link>
                  <form action={deleteLevelTestQuestion}>
                    <input type="hidden" name="id" value={q.id} />
                    <AdminGhostButton tone="danger">Sil</AdminGhostButton>
                  </form>
                </div>
              </div>
            </AdminRecordCard>
          ))}
        </div>
      )}
    </div>
  );
}
