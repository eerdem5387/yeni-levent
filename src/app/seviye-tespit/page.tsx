import type { Metadata } from "next";
import { LevelTestApp } from "@/components/level-test/LevelTestApp";
import { levelTestInfo } from "@/lib/level-test/config";
import { loadLevelTestQuestions, toPublicQuestions } from "@/lib/level-test/questions";

// Site menüsünden bağlantı verilmeyen, arama motorlarına kapalı fuar sayfası.
export const metadata: Metadata = {
  title: levelTestInfo.title,
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

export default async function LevelTestPage() {
  const questions = await loadLevelTestQuestions();
  if (questions.length === 0) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#f4f7fb] p-6 text-center">
        <div className="max-w-md rounded-3xl border border-[#d0dae9] bg-white p-8 shadow-[0_16px_40px_rgba(8,42,94,0.08)]">
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#082a5e]">
            {levelTestInfo.title}
          </h1>
          <p className="mt-3 text-[#39557e]">Sınav hazırlanıyor. Lütfen daha sonra tekrar deneyin.</p>
        </div>
      </div>
    );
  }
  return <LevelTestApp questions={toPublicQuestions(questions)} />;
}
