import { NextResponse } from "next/server";
import { z } from "zod";
import { levelTestInfo } from "@/lib/level-test/config";

import { validateLevelTestForm } from "@/lib/level-test/validation";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  studentName: z.string().max(80),
  school: z.string().max(160),
  motherName: z.string().max(80),
  motherPhone: z.string().max(20),
  fatherName: z.string().max(80),
  fatherPhone: z.string().max(20),
  kvkkConsent: z.boolean(),
});

export async function POST(req: Request) {
  try {
    const questionCount = await prisma.levelTestQuestion.count();
    if (questionCount === 0) {
      return NextResponse.json({ error: "Sınav henüz hazır değil." }, { status: 503 });
    }
    const body = schema.parse(await req.json());
    const { data, error } = validateLevelTestForm(body);
    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    const entry = await prisma.levelTestEntry.create({
      data: { ...data, testKey: levelTestInfo.key },
      select: { id: true },
    });

    return NextResponse.json({ ok: true, id: entry.id });
  } catch (error) {
    console.error("[api/seviye-tespit/start]", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Lütfen formu kontrol edin." }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Kayıt oluşturulamadı. Lütfen tekrar deneyin." },
      { status: 500 },
    );
  }
}
