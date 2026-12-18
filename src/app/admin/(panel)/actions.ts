"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("Yetkisiz");
}

export async function saveEvent(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const title = String(formData.get("title") || "");
  const content = String(formData.get("content") || "");
  const coverImage = String(formData.get("coverImage") || "") || null;
  const published = formData.get("published") === "on";
  const slug = slugify(title);
  const categoryIds = formData.getAll("categoryIds").map(String);
  const categoryWhereUniques = categoryIds.map((categoryId) => ({ id: categoryId }));

  // NOTE: Prisma nested inputs for `create` don't support `set` (only `connect/create`),
  // while `update` supports `set`. Bu yüzden iki ayrı nested input hazırlıyoruz.
  const categoriesCreate =
    categoryWhereUniques.length > 0 ? { connect: categoryWhereUniques } : undefined;
  const categoriesUpdate = { set: categoryWhereUniques };

  if (id) {
    await prisma.event.update({
      where: { id },
      data: { title, slug, content, coverImage, published, categories: categoriesUpdate },
    });
  } else {
    const excerpt = content.trim().slice(0, 200) || title;
    await prisma.event.create({
      data: {
        title,
        slug,
        excerpt,
        content,
        location: "",
        eventDate: new Date(),
        coverImage,
        published,
        ...(categoriesCreate ? { categories: categoriesCreate } : {}),
      },
    });
  }
  revalidatePath("/admin/etkinlikler");
  revalidatePath("/etkinlikler");
  revalidatePath("/");
}

export async function saveEventCategory(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;

  const slug = slugify(name);
  const existing = await prisma.eventCategory.findUnique({ where: { slug } });
  if (existing) return;

  await prisma.eventCategory.create({ data: { name, slug } });
  revalidatePath("/admin/etkinlikler");
}

export async function deleteEventCategory(formData: FormData) {
  await requireAdmin();
  await prisma.eventCategory.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/admin/etkinlikler");
  revalidatePath("/etkinlikler");
  revalidatePath("/");
}

export async function deleteEvent(formData: FormData) {
  await requireAdmin();
  await prisma.event.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/admin/etkinlikler");
  revalidatePath("/etkinlikler");
  revalidatePath("/");
}

export async function saveProgram(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const title = String(formData.get("title") || "");
  const summary = String(formData.get("summary") || "");
  const description = String(formData.get("description") || "");
  const order = Number(formData.get("order") || 0);
  const published = formData.get("published") === "on";
  const slug = slugify(String(formData.get("slug") || title));

  if (id) {
    await prisma.program.update({
      where: { id },
      data: { title, slug, summary, description, order, published },
    });
  } else {
    await prisma.program.create({
      data: { title, slug, summary, description, order, published },
    });
  }
  revalidatePath("/admin/programlar");
  revalidatePath("/programlar");
  revalidatePath("/");
}

export async function deleteProgram(formData: FormData) {
  await requireAdmin();
  await prisma.program.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/admin/programlar");
  revalidatePath("/programlar");
  revalidatePath("/");
}

function revalidateStaffPaths() {
  revalidatePath("/admin/kadro");
  revalidatePath("/hakkimizda");
  revalidatePath("/kadro");
}

async function nextStaffOrder(categoryId: string | null) {
  const max = await prisma.staff.aggregate({
    where: { categoryId },
    _max: { order: true },
  });
  return (max._max.order ?? 0) + 1;
}

async function reindexStaffInCategory(categoryId: string | null) {
  const members = await prisma.staff.findMany({
    where: { categoryId },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });
  if (members.length === 0) return;
  await prisma.$transaction(
    members.map((member, index) =>
      prisma.staff.update({ where: { id: member.id }, data: { order: index + 1 } }),
    ),
  );
}

async function reindexStaffCategories() {
  const categories = await prisma.staffCategory.findMany({
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });
  if (categories.length === 0) return;
  await prisma.$transaction(
    categories.map((category, index) =>
      prisma.staffCategory.update({
        where: { id: category.id },
        data: { order: index + 1 },
      }),
    ),
  );
}

export async function saveStaff(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "");
  const title = String(formData.get("title") || "");
  const photoUrl = String(formData.get("photoUrl") || "").trim() || null;
  const categoryId = String(formData.get("categoryId") || "").trim() || null;
  const published = formData.get("published") === "on";

  if (!id && !photoUrl) {
    throw new Error("Yeni kadro üyesi için fotoğraf zorunludur.");
  }

  if (id) {
    const existing = await prisma.staff.findUnique({ where: { id } });
    if (!existing) throw new Error("Üye bulunamadı.");

    const categoryChanged = existing.categoryId !== categoryId;
    await prisma.staff.update({
      where: { id },
      data: {
        name,
        title,
        photoUrl,
        published,
        categoryId,
        ...(categoryChanged ? { order: await nextStaffOrder(categoryId) } : {}),
      },
    });
    if (categoryChanged) {
      await reindexStaffInCategory(existing.categoryId);
      await reindexStaffInCategory(categoryId);
    }
  } else {
    await prisma.staff.create({
      data: {
        name,
        title,
        bio: "",
        photoUrl,
        order: await nextStaffOrder(categoryId),
        published,
        categoryId,
      },
    });
  }
  revalidateStaffPaths();
  redirect("/admin/kadro");
}

export async function deleteStaff(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const existing = await prisma.staff.findUnique({ where: { id } });
  await prisma.staff.delete({ where: { id } });
  if (existing) await reindexStaffInCategory(existing.categoryId);
  revalidateStaffPaths();
}

export async function moveStaff(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const direction = String(formData.get("direction") || "");
  if (direction !== "up" && direction !== "down") return;

  const member = await prisma.staff.findUnique({ where: { id } });
  if (!member) return;

  const siblings = await prisma.staff.findMany({
    where: { categoryId: member.categoryId },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });
  const index = siblings.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= siblings.length) return;

  const ordered = [...siblings];
  const [item] = ordered.splice(index, 1);
  ordered.splice(target, 0, item);

  await prisma.$transaction(
    ordered.map((entry, i) =>
      prisma.staff.update({ where: { id: entry.id }, data: { order: i + 1 } }),
    ),
  );
  revalidateStaffPaths();
}

export async function saveStaffCategory(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  if (!name) throw new Error("Kategori adı gerekli.");

  const slugBase = slugify(name);
  const slug = slugBase || `kategori-${Date.now()}`;

  if (id) {
    await prisma.staffCategory.update({
      where: { id },
      data: { name },
    });
  } else {
    const max = await prisma.staffCategory.aggregate({ _max: { order: true } });
    await prisma.staffCategory.create({
      data: { name, slug, order: (max._max.order ?? 0) + 1 },
    });
  }
  revalidateStaffPaths();
}

export async function moveStaffCategory(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const direction = String(formData.get("direction") || "");
  if (direction !== "up" && direction !== "down") return;

  const categories = await prisma.staffCategory.findMany({
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });
  const index = categories.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= categories.length) return;

  const ordered = [...categories];
  const [item] = ordered.splice(index, 1);
  ordered.splice(target, 0, item);

  await prisma.$transaction(
    ordered.map((entry, i) =>
      prisma.staffCategory.update({ where: { id: entry.id }, data: { order: i + 1 } }),
    ),
  );
  revalidateStaffPaths();
}

export async function deleteStaffCategory(formData: FormData) {
  await requireAdmin();
  await prisma.staffCategory.delete({ where: { id: String(formData.get("id")) } });
  await reindexStaffCategories();
  revalidateStaffPaths();
}

export async function savePage(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const title = String(formData.get("title") || "");
  const content = String(formData.get("content") || "");
  await prisma.page.update({ where: { id }, data: { title, content } });
  revalidatePath("/admin/sayfalar");
  revalidatePath("/hakkimizda");
}

export async function saveSettings(formData: FormData) {
  await requireAdmin();
  await prisma.siteSetting.upsert({
    where: { id: "main" },
    update: {
      siteName: String(formData.get("siteName") || ""),
      phone: String(formData.get("phone") || ""),
      email: String(formData.get("email") || ""),
      address: String(formData.get("address") || ""),
      heroTitle: String(formData.get("heroTitle") || ""),
      heroSubtitle: String(formData.get("heroSubtitle") || ""),
      aboutPreview: String(formData.get("aboutPreview") || ""),
    },
    create: {
      id: "main",
      siteName: String(formData.get("siteName") || "Levent Koleji"),
      phone: String(formData.get("phone") || ""),
      email: String(formData.get("email") || ""),
      address: String(formData.get("address") || ""),
      heroTitle: String(formData.get("heroTitle") || ""),
      heroSubtitle: String(formData.get("heroSubtitle") || ""),
      aboutPreview: String(formData.get("aboutPreview") || ""),
    },
  });
  revalidatePath("/admin/ayarlar");
  revalidatePath("/");
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  await prisma.contactMessage.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/admin/mesajlar");
}

export async function deleteCompetitionApplication(formData: FormData) {
  await requireAdmin();
  await prisma.competitionApplication.delete({
    where: { id: String(formData.get("id")) },
  });
  revalidatePath("/admin/yarisma-basvurulari");
  revalidatePath("/admin");
}

export async function deleteTripApplication(formData: FormData) {
  await requireAdmin();
  await prisma.tripApplication.delete({
    where: { id: String(formData.get("id")) },
  });
  revalidatePath("/admin/gezi-basvurulari");
  revalidatePath("/admin");
}

export async function deleteTournamentApplication(formData: FormData) {
  await requireAdmin();
  await prisma.tournamentApplication.delete({
    where: { id: String(formData.get("id")) },
  });
  revalidatePath("/admin/turnuva-basvurulari");
  revalidatePath("/admin");
}

export async function deleteLevelTestEntry(formData: FormData) {
  await requireAdmin();
  await prisma.levelTestEntry.delete({
    where: { id: String(formData.get("id")) },
  });
  revalidatePath("/admin/seviye-tespit");
  revalidatePath("/admin");
}

const LEVEL_TEST_QUESTIONS_PATH = "/admin/seviye-tespit/sorular";

function readLevelTestQuestionForm(formData: FormData) {
  const instruction = String(formData.get("instruction") || "").trim();
  const passage = String(formData.get("passage") || "").trim();
  const prompt = String(formData.get("prompt") || "").trim();
  const rawOptions = ["A", "B", "C", "D", "E"].map((letter) =>
    String(formData.get(`option${letter}`) || "").trim(),
  );
  const answerLetter = String(formData.get("answer") || "");
  const answerIndex = ["A", "B", "C", "D", "E"].indexOf(answerLetter);

  // Boş şıklar yalnızca sondan bırakılabilir (ör. 4 şıklı soru: E boş).
  const lastFilled = rawOptions.reduce((last, o, i) => (o ? i : last), -1);
  const options = rawOptions.slice(0, lastFilled + 1);

  if (!prompt) return { error: "Soru metni boş olamaz." };
  if (options.length < 2) return { error: "En az iki şık (A ve B) doldurulmalı." };
  if (options.some((o) => !o)) {
    return { error: "Şıklar arasında boşluk bırakmayın (ör. B boşken C dolu olamaz)." };
  }
  if (answerIndex < 0 || answerIndex >= options.length) {
    return { error: "Doğru cevabı dolu şıklardan biri olarak seçin." };
  }
  return { data: { instruction, passage, prompt, options, answer: answerIndex } };
}

function questionFormRedirect(base: string, error: string) {
  redirect(`${base}${base.includes("?") ? "&" : "?"}hata=${encodeURIComponent(error)}`);
}

export async function saveLevelTestQuestion(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const next = String(formData.get("next") || "list");
  const formPath = id ? `${LEVEL_TEST_QUESTIONS_PATH}/${id}` : `${LEVEL_TEST_QUESTIONS_PATH}/yeni`;

  const parsed = readLevelTestQuestionForm(formData);
  if (!parsed.data) {
    questionFormRedirect(formPath, parsed.error ?? "Form geçersiz.");
    return;
  }

  if (id) {
    await prisma.levelTestQuestion.update({ where: { id }, data: parsed.data });
  } else {
    const last = await prisma.levelTestQuestion.findFirst({
      orderBy: { order: "desc" },
      select: { order: true },
    });
    await prisma.levelTestQuestion.create({
      data: { ...parsed.data, order: (last?.order ?? 0) + 1 },
    });
  }

  revalidatePath(LEVEL_TEST_QUESTIONS_PATH);
  revalidatePath("/seviye-tespit");
  redirect(next === "new" ? `${LEVEL_TEST_QUESTIONS_PATH}/yeni?kaydedildi=1` : LEVEL_TEST_QUESTIONS_PATH);
}

export async function deleteLevelTestQuestion(formData: FormData) {
  await requireAdmin();
  await prisma.levelTestQuestion.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath(LEVEL_TEST_QUESTIONS_PATH);
  revalidatePath("/seviye-tespit");
}

export async function moveLevelTestQuestion(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const direction = String(formData.get("direction")) === "up" ? -1 : 1;
  const all = await prisma.levelTestQuestion.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: { id: true },
  });
  const index = all.findIndex((q) => q.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= all.length) return;
  [all[index], all[target]] = [all[target], all[index]];
  await prisma.$transaction(
    all.map((q, i) => prisma.levelTestQuestion.update({ where: { id: q.id }, data: { order: i + 1 } })),
  );
  revalidatePath(LEVEL_TEST_QUESTIONS_PATH);
  revalidatePath("/seviye-tespit");
}
