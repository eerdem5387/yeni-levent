import { AdminPageHeader } from "@/components/admin/ui";
import { LevelTestQuestionForm } from "@/components/admin/LevelTestQuestionForm";
import { prisma } from "@/lib/prisma";

export default async function NewLevelTestQuestionPage({
  searchParams,
}: {
  searchParams: Promise<{ hata?: string; kaydedildi?: string }>;
}) {
  const { hata, kaydedildi } = await searchParams;
  const [count, last] = await Promise.all([
    prisma.levelTestQuestion.count(),
    prisma.levelTestQuestion.findFirst({
      orderBy: [{ order: "desc" }, { createdAt: "desc" }],
      select: { instruction: true, passage: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Yeni Soru"
        description="Yönerge ve paragraf, kolaylık olsun diye bir önceki sorudan kopyalanarak gelir; gerekirse değiştirin veya silin."
      />
      <LevelTestQuestionForm
        number={count + 1}
        error={hata}
        saved={kaydedildi === "1"}
        values={{
          instruction: last?.instruction ?? "",
          passage: last?.passage ?? "",
          prompt: "",
          options: [],
          answer: null,
        }}
      />
    </div>
  );
}
