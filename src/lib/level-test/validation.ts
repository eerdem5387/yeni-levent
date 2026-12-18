import {
  formatPersonName,
  isValidPersonName,
  isValidPhone,
  normalizePhone,
} from "@/lib/form-guards";

export type LevelTestFormInput = {
  studentName: string;
  school: string;
  motherName: string;
  motherPhone: string;
  fatherName: string;
  fatherPhone: string;
  kvkkConsent: boolean;
};

export function formatSchoolName(value: string) {
  return value.replace(/\s+/g, " ").trim().slice(0, 120);
}

/** Formu normalize eder; hata varsa ilk hatayı döndürür. */
export function validateLevelTestForm(input: LevelTestFormInput) {
  const data = {
    studentName: formatPersonName(input.studentName),
    school: formatSchoolName(input.school),
    motherName: formatPersonName(input.motherName),
    motherPhone: input.motherPhone.trim() ? normalizePhone(input.motherPhone) : "",
    fatherName: formatPersonName(input.fatherName),
    fatherPhone: input.fatherPhone.trim() ? normalizePhone(input.fatherPhone) : "",
    kvkkConsent: Boolean(input.kvkkConsent),
  };

  let error: string | null = null;

  const parent = (label: string, name: string, phone: string) => {
    if (!name && !phone) return null;
    if (!isValidPersonName(name)) return `${label} adını ve soyadını yazın (yalnızca harf).`;
    if (!isValidPhone(phone)) return `${label} telefonunu 05xx xxx xx xx biçiminde yazın.`;
    return null;
  };

  if (!isValidPersonName(data.studentName)) {
    error = "Öğrencinin adını ve soyadını yazın (yalnızca harf).";
  } else if (data.school.length < 3) {
    error = "Okuduğu okulun adını yazın.";
  } else {
    error =
      parent("Anne", data.motherName, data.motherPhone) ??
      parent("Baba", data.fatherName, data.fatherPhone);
    if (!error && !data.motherName && !data.fatherName) {
      error = "En az bir velinin (anne veya baba) adını ve telefonunu yazın.";
    }
    if (!error && !data.kvkkConsent) {
      error = "Devam etmek için KVKK aydınlatma metnini onaylayın.";
    }
  }

  return { data, error };
}
