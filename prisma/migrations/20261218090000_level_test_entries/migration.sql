-- CreateTable
CREATE TABLE "LevelTestEntry" (
    "id" TEXT NOT NULL,
    "testKey" TEXT NOT NULL DEFAULT 'fuar-ingilizce',
    "studentName" TEXT NOT NULL,
    "school" TEXT NOT NULL,
    "motherName" TEXT NOT NULL DEFAULT '',
    "motherPhone" TEXT NOT NULL DEFAULT '',
    "fatherName" TEXT NOT NULL DEFAULT '',
    "fatherPhone" TEXT NOT NULL DEFAULT '',
    "kvkkConsent" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'started',
    "correctCount" INTEGER,
    "totalQuestions" INTEGER,
    "score" DOUBLE PRECISION,
    "level" TEXT,
    "levelLabel" TEXT,
    "answers" JSONB,
    "durationSeconds" INTEGER,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "LevelTestEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LevelTestEntry_createdAt_idx" ON "LevelTestEntry"("createdAt");

-- CreateIndex
CREATE INDEX "LevelTestEntry_level_idx" ON "LevelTestEntry"("level");

-- CreateTable
CREATE TABLE "LevelTestQuestion" (
    "id" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "instruction" TEXT NOT NULL DEFAULT '',
    "passage" TEXT NOT NULL DEFAULT '',
    "prompt" TEXT NOT NULL,
    "options" TEXT[],
    "answer" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LevelTestQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LevelTestQuestion_order_idx" ON "LevelTestQuestion"("order");
