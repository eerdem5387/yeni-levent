import Link from "next/link";
import { saveLevelTestQuestion } from "@/app/admin/(panel)/actions";

const LETTERS = ["A", "B", "C", "D", "E"] as const;

const fieldClass =
  "w-full rounded-xl border border-[#d0dae9] bg-white px-3.5 py-2.5 text-sm text-[#082a5e] outline-none ring-[#1363df]/20 focus:border-[#1363df] focus:ring-2";

export type LevelTestQuestionFormValues = {
  id?: string;
  instruction: string;
  passage: string;
  prompt: string;
  options: string[];
  answer: number | null;
};

export function LevelTestQuestionForm({
  values,
  number,
  error,
  saved,
}: {
  values: LevelTestQuestionFormValues;
  number: number;
  error?: string;
  saved?: boolean;
}) {
  return (
    <form
      action={saveLevelTestQuestion}
      className="space-y-6 rounded-2xl border border-[#e7effc] bg-white p-5 shadow-[0_8px_24px_rgba(8,42,94,0.04)] sm:p-7"
    >
      {values.id && <input type="hidden" name="id" value={values.id} />}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#082a5e]">
          {number}. Soru
        </p>
        {saved && (
          <span className="rounded-full bg-[#e8f8ef] px-3 py-1 text-xs font-semibold text-[#0f7a45]">
            Önceki soru kaydedildi
          </span>
        )}
      </div>

      {error && (
        <p className="rounded-xl bg-[#fde8ea] px-4 py-3 text-sm text-[#C0000C]">{error}</p>
      )}

      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-[#39557e]">
          Yönerge <span className="font-normal text-[#39557e]/70">(isteğe bağlı)</span>
        </span>
        <input
          name="instruction"
          defaultValue={values.instruction}
          placeholder="Örn. Cümlede boş bırakılan yere uygun düşen sözcük veya ifadeyi bulunuz."
          className={fieldClass}
        />
      </label>

      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-[#39557e]">
          Okuma parçası / paragraf{" "}
          <span className="font-normal text-[#39557e]/70">
            (isteğe bağlı — birden fazla soru aynı paragrafı kullanıyorsa her birine aynı metni
            yazın)
          </span>
        </span>
        <textarea
          name="passage"
          defaultValue={values.passage}
          rows={5}
          className={fieldClass}
        />
      </label>

      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-[#39557e]">Soru metni *</span>
        <textarea
          name="prompt"
          defaultValue={values.prompt}
          rows={3}
          required
          placeholder="Örn. Bears do not generally ---- by sound and usually are quiet."
          className={fieldClass}
        />
      </label>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-[#39557e]">
          Şıklar ve doğru cevap *{" "}
          <span className="font-normal text-[#39557e]/70">
            (doğru şıkkın solundaki daireyi işaretleyin; 4 şıklı soruda E&apos;yi boş bırakın)
          </span>
        </legend>
        <div className="space-y-2.5">
          {LETTERS.map((letter, i) => (
            <div
              key={letter}
              className="flex items-start gap-3 rounded-xl border border-[#e7effc] bg-[#f8fbff] p-2.5 has-[:checked]:border-[#0f7a45] has-[:checked]:bg-[#e8f8ef]"
            >
              <label className="flex shrink-0 cursor-pointer items-center gap-2 pt-2 text-sm font-bold text-[#082a5e]">
                <input
                  type="radio"
                  name="answer"
                  value={letter}
                  defaultChecked={values.answer === i}
                  required
                  className="h-5 w-5 accent-[#0f7a45]"
                  aria-label={`${letter} doğru cevap`}
                />
                {letter})
              </label>
              <textarea
                name={`option${letter}`}
                defaultValue={values.options[i] ?? ""}
                rows={1}
                className={`${fieldClass} min-h-[42px]`}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3 border-t border-[#e7effc] pt-5">
        {!values.id && (
          <button
            type="submit"
            name="next"
            value="new"
            className="rounded-xl bg-[#1363df] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2494e4]"
          >
            Kaydet ve sonraki soruyu ekle
          </button>
        )}
        <button
          type="submit"
          name="next"
          value="list"
          className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
            values.id
              ? "bg-[#1363df] text-white hover:bg-[#2494e4]"
              : "border border-[#d0dae9] bg-white text-[#082a5e] hover:border-[#1363df]/40"
          }`}
        >
          {values.id ? "Kaydet" : "Kaydet ve listeye dön"}
        </button>
        <Link
          href="/admin/seviye-tespit/sorular"
          className="text-sm font-medium text-[#39557e] hover:text-[#1363df]"
        >
          Vazgeç
        </Link>
      </div>
    </form>
  );
}
