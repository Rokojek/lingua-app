-- AlterTable
ALTER TABLE "LexemeTranslation" ADD COLUMN "tip" TEXT;

-- CreateTable
CREATE TABLE "CompletedLesson" (
    "userId" TEXT NOT NULL,
    "courseSlug" TEXT NOT NULL,
    "unitSlug" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "completedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("userId", "courseSlug", "unitSlug", "position"),
    CONSTRAINT "CompletedLesson_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
