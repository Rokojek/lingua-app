/*
  Warnings:

  - You are about to drop the `Exercise` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "Exercise";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "AcceptedAnswer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "text" TEXT NOT NULL,
    "baseCode" TEXT,
    "lexemeId" TEXT,
    "sentenceId" TEXT,
    CONSTRAINT "AcceptedAnswer_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AcceptedAnswer_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "Sentence" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AnswerReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "exerciseType" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "expected" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "lexemeId" TEXT,
    "sentenceId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AnswerReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AnswerReport_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "AnswerReport_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "Sentence" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "AcceptedAnswer_lexemeId_idx" ON "AcceptedAnswer"("lexemeId");

-- CreateIndex
CREATE INDEX "AcceptedAnswer_sentenceId_idx" ON "AcceptedAnswer"("sentenceId");
