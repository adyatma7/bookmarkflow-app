-- CreateTable
CREATE TABLE "Bookmark" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "url" TEXT,
    "title" TEXT NOT NULL,
    "raw_text" TEXT NOT NULL DEFAULT '',
    "ai_summary" TEXT NOT NULL DEFAULT '',
    "ai_tags" TEXT NOT NULL DEFAULT '',
    "kanban_status" TEXT NOT NULL DEFAULT 'to-read',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
