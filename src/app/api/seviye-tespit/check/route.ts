import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  id: z.string().min(1).max(40),
  questionId: z.string().min(1).max(40),
  choice: z.number().int().min(0).max(9),
});

/**
 * Öğrenci bir şıkkı işaretlediğinde cevabı kilitler ve doğru şıkkı döndürür.
 * İlk işaretlenen cevap sunucuda saklanır; sonradan değiştirilemez.
 */
export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());

    const [entry, question] = await Promise.all([
      prisma.levelTestEntry.findUnique({
        where: { id: body.id },
        select: { id: true, status: true, answers: true },
      }),
      prisma.levelTestQuestion.findUnique({
        where: { id: body.questionId },
        select: { id: true, answer: true, options: true },
      }),
    ]);
    if (!entry || !question) {
      return NextResponse.json({ error: "Kayıt bulunamadı." }, { status: 404 });
    }
    if (entry.status !== "started") {
      return NextResponse.json({ error: "Bu sınav zaten tamamlandı." }, { status: 409 });
    }
    if (body.choice >= question.options.length) {
      return NextResponse.json({ error: "Geçersiz şık." }, { status: 400 });
    }

    const stored =
      entry.answers && typeof entry.answers === "object" && !Array.isArray(entry.answers)
        ? (entry.answers as Record<string, number>)
        : {};
    let choice = stored[question.id];
    if (typeof choice !== "number") {
      choice = body.choice;
      await prisma.levelTestEntry.update({
        where: { id: entry.id },
        data: { answers: { ...stored, [question.id]: choice } },
      });
    }

    return NextResponse.json({ ok: true, choice, correct: question.answer });
  } catch (error) {
    console.error("[api/seviye-tespit/check]", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
    }
    return NextResponse.json({ error: "Cevap kontrol edilemedi." }, { status: 500 });
  }
}
