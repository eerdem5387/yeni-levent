import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/ui";
import { LevelTestQuestionForm } from "@/components/admin/LevelTestQuestionForm";
import { prisma } from "@/lib/prisma";

export default async function EditLevelTestQuestionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ hata?: string }>;
}) {
  const [{ id }, { hata }] = await Promise.all([params, searchParams]);
  const question = await prisma.levelTestQuestion.findUnique({ where: { id } });
  if (!question) notFound();

  const number =
    (await prisma.levelTestQuestion.count({
      where: {
        OR: [
          { order: { lt: question.order } },
          { order: question.order, createdAt: { lt: question.createdAt } },
        ],
      },
    })) + 1;

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Soruyu Düzenle" />
      <LevelTestQuestionForm
        number={number}
        error={hata}
        values={{
          id: question.id,
          instruction: question.instruction,
          passage: question.passage,
          prompt: question.prompt,
          options: question.options,
          answer: question.answer,
        }}
      />
    </div>
  );
}
