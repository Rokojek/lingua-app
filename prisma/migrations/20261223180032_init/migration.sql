-- CreateTable
CREATE TABLE "Language" (
    "code" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "nativeName" TEXT NOT NULL,
    "ttsLocale" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "LanguagePair" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "baseCode" TEXT NOT NULL,
    "targetCode" TEXT NOT NULL,
    CONSTRAINT "LanguagePair_baseCode_fkey" FOREIGN KEY ("baseCode") REFERENCES "Language" ("code") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "LanguagePair_targetCode_fkey" FOREIGN KEY ("targetCode") REFERENCES "Language" ("code") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Course" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "pairId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Course_pairId_fkey" FOREIGN KEY ("pairId") REFERENCES "LanguagePair" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Unit" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "courseId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "cefrLevel" TEXT NOT NULL,
    "grammarNote" TEXT,
    "passThreshold" REAL NOT NULL DEFAULT 0.8,
    CONSTRAINT "Unit_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Lesson" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "unitId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    CONSTRAINT "Lesson_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "Unit" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LessonItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "lessonId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "lexemeId" TEXT,
    "sentenceId" TEXT,
    CONSTRAINT "LessonItem_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "LessonItem_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "LessonItem_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "Sentence" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Exercise" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "lessonId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "skill" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    CONSTRAINT "Exercise_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Source" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "license" TEXT NOT NULL,
    "licenseUrl" TEXT NOT NULL,
    "attribution" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Lexeme" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "languageCode" TEXT NOT NULL,
    "lemma" TEXT NOT NULL,
    "partOfSpeech" TEXT NOT NULL,
    "gender" TEXT,
    "ipa" TEXT,
    "cefrLevel" TEXT,
    "frequencyRank" INTEGER,
    "sourceId" TEXT NOT NULL,
    "externalId" TEXT,
    "author" TEXT,
    "license" TEXT NOT NULL,
    CONSTRAINT "Lexeme_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LexemeForm" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "lexemeId" TEXT NOT NULL,
    "form" TEXT NOT NULL,
    "tags" TEXT NOT NULL,
    CONSTRAINT "LexemeForm_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LexemeTranslation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "lexemeId" TEXT NOT NULL,
    "languageCode" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "LexemeTranslation_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Sentence" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "languageCode" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "externalId" TEXT,
    "author" TEXT,
    "license" TEXT NOT NULL,
    CONSTRAINT "Sentence_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SentenceLink" (
    "fromId" TEXT NOT NULL,
    "toId" TEXT NOT NULL,

    PRIMARY KEY ("fromId", "toId"),
    CONSTRAINT "SentenceLink_fromId_fkey" FOREIGN KEY ("fromId") REFERENCES "Sentence" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SentenceLink_toId_fkey" FOREIGN KEY ("toId") REFERENCES "Sentence" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SentenceLexeme" (
    "sentenceId" TEXT NOT NULL,
    "lexemeId" TEXT NOT NULL,

    PRIMARY KEY ("sentenceId", "lexemeId"),
    CONSTRAINT "SentenceLexeme_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "Sentence" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SentenceLexeme_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Asset" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "originalUrl" TEXT NOT NULL,
    "mimeType" TEXT,
    "author" TEXT NOT NULL,
    "authorUrl" TEXT,
    "license" TEXT NOT NULL,
    "licenseUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "sourceId" TEXT NOT NULL,
    "lexemeId" TEXT,
    "sentenceId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Asset_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Asset_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Asset_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "Sentence" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "displayName" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Enrollment" (
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("userId", "courseId"),
    CONSTRAINT "Enrollment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Enrollment_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "LanguagePair_baseCode_targetCode_key" ON "LanguagePair"("baseCode", "targetCode");

-- CreateIndex
CREATE UNIQUE INDEX "Course_slug_key" ON "Course"("slug");

-- CreateIndex
CREATE INDEX "Unit_courseId_position_idx" ON "Unit"("courseId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "Unit_courseId_slug_key" ON "Unit"("courseId", "slug");

-- CreateIndex
CREATE INDEX "Lesson_unitId_position_idx" ON "Lesson"("unitId", "position");

-- CreateIndex
CREATE INDEX "LessonItem_lessonId_position_idx" ON "LessonItem"("lessonId", "position");

-- CreateIndex
CREATE INDEX "Exercise_lessonId_position_idx" ON "Exercise"("lessonId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "Source_slug_key" ON "Source"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Lexeme_languageCode_lemma_partOfSpeech_key" ON "Lexeme"("languageCode", "lemma", "partOfSpeech");

-- CreateIndex
CREATE INDEX "LexemeForm_lexemeId_idx" ON "LexemeForm"("lexemeId");

-- CreateIndex
CREATE INDEX "LexemeForm_form_idx" ON "LexemeForm"("form");

-- CreateIndex
CREATE INDEX "LexemeTranslation_lexemeId_languageCode_idx" ON "LexemeTranslation"("lexemeId", "languageCode");

-- CreateIndex
CREATE INDEX "Sentence_languageCode_idx" ON "Sentence"("languageCode");

-- CreateIndex
CREATE UNIQUE INDEX "Sentence_sourceId_externalId_key" ON "Sentence"("sourceId", "externalId");

-- CreateIndex
CREATE INDEX "SentenceLink_toId_idx" ON "SentenceLink"("toId");

-- CreateIndex
CREATE INDEX "SentenceLexeme_lexemeId_idx" ON "SentenceLexeme"("lexemeId");

-- CreateIndex
CREATE INDEX "Asset_lexemeId_idx" ON "Asset"("lexemeId");

-- CreateIndex
CREATE INDEX "Asset_sentenceId_idx" ON "Asset"("sentenceId");
