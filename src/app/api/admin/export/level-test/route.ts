import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { buildExcelBuffer, excelResponse } from "@/lib/export-excel";
import { buildLevelTestWhere } from "@/lib/level-test/admin";
import { formatPhoneDisplay } from "@/lib/form-guards";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response("Yetkisiz", { status: 401 });
  }

  const params = new URL(req.url).searchParams;
  const entries = await prisma.levelTestEntry.findMany({
    where: buildLevelTestWhere({
      seviye: params.get("seviye") ?? undefined,
      q: params.get("q") ?? undefined,
    }),
    orderBy: { createdAt: "desc" },
  });

  const rows = entries.map((e, index) => ({
    Sıra: index + 1,
    "Öğrenci Ad Soyad": e.studentName,
    Okul: e.school,
    Seviye: e.level ?? "",
    "Seviye Adı": e.levelLabel ?? "",
    Doğru: e.correctCount ?? "",
    "Soru Sayısı": e.totalQuestions ?? "",
    "Puan (100)": e.score ?? "",
    "Anne Ad Soyad": e.motherName,
    "Anne Telefon": e.motherPhone ? formatPhoneDisplay(e.motherPhone) : "",
    "Baba Ad Soyad": e.fatherName,
    "Baba Telefon": e.fatherPhone ? formatPhoneDisplay(e.fatherPhone) : "",
    Durum: e.status === "completed" ? "Tamamlandı" : "Yarım kaldı",
    "Süre (sn)": e.durationSeconds ?? "",
    Tarih: new Date(e.createdAt).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" }),
  }));

  const stamp = new Date().toISOString().slice(0, 10);
  const buffer = buildExcelBuffer(rows, "Seviye Tespit");
  return excelResponse(buffer, `seviye-tespit-${stamp}.xlsx`);
}
