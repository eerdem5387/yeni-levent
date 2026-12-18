/**
 * SUNUCU TARAFI — doğru cevapları içerir; istemci bileşenlerinden import ETMEYİN.
 *
 * Sorular, şıklar ve doğru cevaplar yönetim panelinden
 * (Seviye Tespit → Sorular) girilir ve veritabanında tutulur.
 * Hiç soru yokken sınav sayfası kilitli kalır.
 */

import { prisma } from "@/lib/prisma";
import type { PublicLevelQuestion } from "./config";

export type LevelQuestion = PublicLevelQuestion & { answer: number };

export const OPTION_LETTERS = ["A", "B", "C", "D", "E"] as const;
export const MAX_OPTIONS = OPTION_LETTERS.length;
export const MIN_OPTIONS = 2;

export async function loadLevelTestQuestions(): Promise<LevelQuestion[]> {
  const rows = await prisma.levelTestQuestion.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });
  return rows.map((row, i) => ({
    id: row.id,
    number: i + 1,
    instruction: row.instruction.trim() || undefined,
    passage: row.passage.trim() || undefined,
    prompt: row.prompt,
    options: row.options,
    answer: row.answer,
  }));
}

export function toPublicQuestions(questions: LevelQuestion[]): PublicLevelQuestion[] {
  return questions.map(({ id, number, instruction, passage, prompt, options }) => ({
    id,
    number,
    instruction,
    passage,
    prompt,
    options,
  }));
}
