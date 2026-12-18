/**
 * Yabancı dil seviye tespit sınavı — genel ayarlar ve seviye bantları.
 * Bu dosya tarayıcıya da gönderilir; doğru cevaplar burada DEĞİL,
 * yalnızca sunucuda kalan `questions.ts` içinde tutulur.
 */

export const levelTestInfo = {
  key: "fuar-ingilizce",
  title: "Yabancı Dil Seviye Tespit Sınavı",
  language: "İngilizce",
  /** Sonuç ekranından sonra kaç saniyede başa dönülsün (stant modu). */
  resetAfterSeconds: 45,
  /** Sonuç öğrenciye ekranda gösterilsin mi? */
  showResultToStudent: true,
} as const;

export type LevelBand = {
  code: string;
  label: string;
  /** 40 soruluk sınavda bu seviye için gereken en az doğru sayısı. */
  minCorrect: number;
  description: string;
};

/**
 * ENGLISH PLACEMENT TEST – ASSESSMENT RUBRIC (CEFR)
 * 40 soru · 100 puan · soru başı 2,5 puan. Küçükten büyüğe sıralı olmalı.
 */
export const RUBRIC_QUESTION_COUNT = 40;
export const TOTAL_POINTS = 100;

export const levelBands: LevelBand[] = [
  {
    code: "A1",
    label: "Beginner",
    minCorrect: 0,
    description: "Temel kelime ve kalıpları tanıyor; günlük basit ifadeleri anlayabiliyor.",
  },
  {
    code: "A2",
    label: "Elementary",
    minCorrect: 9,
    description: "Sık kullanılan ifadeleri anlıyor; basit cümlelerle kendini ifade edebiliyor.",
  },
  {
    code: "B1",
    label: "Intermediate",
    minCorrect: 15,
    description: "Tanıdık konulardaki ana fikirleri anlıyor; dil bilgisini büyük ölçüde doğru kullanıyor.",
  },
  {
    code: "B2",
    label: "Upper-Intermediate",
    minCorrect: 22,
    description: "Karmaşık yapıları anlıyor; akıcı ve doğru bir dil kullanımı var.",
  },
  {
    code: "C1",
    label: "Advanced",
    minCorrect: 29,
    description: "İleri düzey dil bilgisi ve kelime hâkimiyeti gösteriyor.",
  },
  {
    code: "C2",
    label: "Proficient",
    minCorrect: 36,
    description: "Dili neredeyse ana dili düzeyinde, çok yetkin biçimde kullanıyor.",
  },
];

/** 100 üzerinden puan (40 soruda soru başı 2,5). */
export function calculateScore(correct: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((correct / total) * TOTAL_POINTS * 10) / 10;
}

/**
 * Doğru sayısına göre seviye. Soru sayısı 40'tan farklıysa doğru sayısı
 * 40'lık ölçeğe oranlanır.
 */
export function getLevelBand(correct: number, total: number): LevelBand {
  const normalized = total > 0 ? (correct / total) * RUBRIC_QUESTION_COUNT : 0;
  let band = levelBands[0];
  for (const candidate of levelBands) {
    if (normalized + 1e-9 >= candidate.minCorrect) band = candidate;
  }
  return band;
}

export function formatScore(score: number) {
  return score.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
}

/** Tarayıcıya gönderilen soru biçimi (doğru cevap içermez). */
export type PublicLevelQuestion = {
  id: string;
  number: number;
  /** Bölüm yönergesi */
  instruction?: string;
  /** Bölümdeki sorularla ortak okuma metni */
  passage?: string;
  prompt: string;
  options: string[];
};
