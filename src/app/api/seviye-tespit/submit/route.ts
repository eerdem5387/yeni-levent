import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateScore, getLevelBand, levelTestInfo } from "@/lib/level-test/config";
import { loadLevelTestQuestions } from "@/lib/level-test/questions";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  id: z.string().min(1).max(40),
  /** soru id → seçilen şık sırası (cevapsız sorular gönderilmez) */
  answers: z.record(z.string(), z.number().int().min(0).max(9)),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());

    const entry = await prisma.levelTestEntry.findUnique({
      where: { id: body.id },
      select: { id: true, status: true, createdAt: true, answers: true },
    });
    if (!entry) {
      return NextResponse.json({ error: "Sınav kaydı bulunamadı." }, { status: 404 });
    }
    if (entry.status === "completed") {
      return NextResponse.json({ error: "Bu sınav zaten tamamlandı." }, { status: 409 });
    }

    // İşaretlenirken kilitlenen (sunucuda saklanan) cevaplar önceliklidir.
    const locked =
      entry.answers && typeof entry.answers === "object" && !Array.isArray(entry.answers)
        ? (entry.answers as Record<string, number>)
        : {};

    const levelTestQuestions = await loadLevelTestQuestions();
    const answers: Record<string, number> = {};
    let correctCount = 0;
    for (const question of levelTestQuestions) {
      const chosen =
        typeof locked[question.id] === "number" ? locked[question.id] : body.answers[question.id];
      if (chosen === undefined || chosen >= question.options.length) continue;
      answers[question.id] = chosen;
      if (chosen === question.answer) correctCount += 1;
    }

    const totalQuestions = levelTestQuestions.length;
    const score = calculateScore(correctCount, totalQuestions);
    const band = getLevelBand(correctCount, totalQuestions);
    const completedAt = new Date();
    const durationSeconds = Math.max(
      0,
      Math.round((completedAt.getTime() - entry.createdAt.getTime()) / 1000),
    );

    // Aynı anda iki gönderim gelirse yalnızca ilki kaydedilsin.
    const updated = await prisma.levelTestEntry.updateMany({
      where: { id: entry.id, status: "started" },
      data: {
        status: "completed",
        correctCount,
        totalQuestions,
        score,
        level: band.code,
        levelLabel: band.label,
        answers,
        durationSeconds,
        completedAt,
      },
    });
    if (updated.count === 0) {
      return NextResponse.json({ error: "Bu sınav zaten tamamlandı." }, { status: 409 });
    }

    return NextResponse.json({
      ok: true,
      result: levelTestInfo.showResultToStudent
        ? {
            level: band.code,
            levelLabel: band.label,
            description: band.description,
            correctCount,
            totalQuestions,
            score,
          }
        : null,
    });
  } catch (error) {
    console.error("[api/seviye-tespit/submit]", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Sonuç kaydedilemedi. Lütfen tekrar deneyin." },
      { status: 500 },
    );
  }
}
