-- CreateTable
CREATE TABLE "SpokenSentence" (
    "userId" TEXT NOT NULL,
    "sentenceId" TEXT NOT NULL,
    "spokenAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("userId", "sentenceId"),
    CONSTRAINT "SpokenSentence_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SpokenSentence_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "Sentence" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
