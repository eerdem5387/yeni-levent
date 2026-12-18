import type { Prisma } from "@prisma/client";

export type LevelTestFilters = { seviye?: string; q?: string };

export function buildLevelTestWhere({ seviye, q }: LevelTestFilters) {
  const where: Prisma.LevelTestEntryWhereInput = {};
  if (seviye === "yarim") {
    where.status = "started";
  } else if (seviye) {
    where.level = seviye;
  }
  const term = q?.trim();
  if (term) {
    where.OR = [
      { studentName: { contains: term, mode: "insensitive" } },
      { school: { contains: term, mode: "insensitive" } },
      { motherName: { contains: term, mode: "insensitive" } },
      { fatherName: { contains: term, mode: "insensitive" } },
      { motherPhone: { contains: term.replace(/\D/g, "") || term } },
      { fatherPhone: { contains: term.replace(/\D/g, "") || term } },
    ];
  }
  return where;
}
