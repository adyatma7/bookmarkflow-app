# BookmarkFlow: Offline-First Local AI Remaster
**System Architecture & Execution Plan**

## 🎯 Project Objective
Refactor the existing BookmarkFlow (Next.js 15) application from a cloud-dependent Firebase app into a 100% offline, local-first application. The new architecture will use SQLite for local persistence and local small language models (via Ollama) for text summarization and OCR. There should be zero cloud costs, zero latency, and no API rate limits.

## ⚙️ Core Stack & Constraints
- **Framework:** Next.js 15 (App Router)
- **Database:** Prisma ORM + SQLite (Replacing Firebase)
- **AI Engine:** Google Genkit + Ollama (Local)
- **Hardware Constraint:** System runs on a 4GB VRAM GPU (GTX 1650). 
- **AI Models:** `phi4-mini` (3.8B) for text reasoning/summaries. `GLM-OCR` (0.9B) for image/scanned PDF reading.
- **UI/UX Goal:** Keep the interface ultra-clean, minimalist, and responsive (mirroring a Linear.app aesthetic).

---

## 🛠️ Execution Phases

### Phase 1: Infrastructure & Database Migration
**Goal:** Rip out Firebase entirely and establish the local SQLite database.
- [x] **1.1:** Uninstall `firebase` and delete `src/lib/firebase.ts` and `firestore.rules`.
- [x] **1.2:** Install Prisma: `npm install prisma --save-dev` and `npm install @prisma/client`.
- [x] **1.3:** Initialize Prisma for SQLite: `npx prisma init --datasource-provider sqlite`.
- [x] **1.4:** Define the `Bookmark` model in `schema.prisma`. It must include:
    - `id` (String/UUID)
    - `url` (String, optional for PDF uploads)
    - `title` (String)
    - `raw_text` (String - to hold the extracted website/PDF content)
    - `ai_summary` (String)
    - `ai_tags` (String)
    - `kanban_status` (String: 'to-read', 'reading', 'done')
    - `created_at` (DateTime)
- [x] **1.5:** Run the Prisma migration to generate the local `.db` file.

### Phase 2: The Universal Offline Intake Pipeline
**Goal:** Safely extract raw text from any source without using cloud APIs or maxing out the GPU.
- [x] **2.1 Standard Web Scraper (URLs):**
    - Install `jsdom` and `@mozilla/readability`.
    - Create a Next.js server utility that takes a URL, fetches the HTML, and strips it to clean text using Readability.
- [x] **2.2 Digital PDF Extractor:**
    - Install `pdf-parse`.
    - Create an upload handler that reads a dropped PDF file and extracts the embedded digital text array on the CPU.
- [x] **2.3 Fallback CPU OCR (Images/Scanned PDFs):**
    - Install `tesseract.js`.
    - Create a utility that runs local OCR on uploaded images using the system CPU (leaving VRAM free for the AI models).

### Phase 3: Modular Local AI Integration
**Goal:** Route the cleanly extracted text from Phase 2 into our local Ollama models.
- [x] **3.1:** Install the local Ollama plugin for Genkit: `npm install genkitx-ollama`.
- [x] **3.2:** Refactor `src/ai/genkit.ts` to strictly use the local Ollama provider. 
- [x] **3.3:** Set up the modular model router. Implement logic to read `process.env.AI_MODEL` so we can easily swap between `phi4-mini` and `GLM-OCR` without changing the code.
- [x] **3.4:** Write the Server Action `generateInsight(rawText)` that passes the text to the AI and returns the 1-2 sentence summary and 3 bullet points.

### Phase 4: UI Wiring & Local Kanban
**Goal:** Reconnect the frontend to the new local Prisma database.
- [x] **4.1:** Update the Submission Form to use the Phase 2 intake utilities (Scrape -> Extract -> Send to Phase 3 AI -> Save to Prisma).
- [x] **4.2:** Refactor `kanban-board.tsx` and the `@dnd-kit` drag-and-drop logic. Instead of firing Firebase listeners, it should call a Next.js Server Action (`updateBookmarkStatus`) to update the SQLite database in the background.
- [x] **4.3:** Ensure the UI correctly displays the new `ai_summary` and `ai_tags` pulled from the SQLite database.

## 🛑 AI IDE Rules of Engagement
1. **No Ghost Changes:** Do not modify UI styling unless explicitly instructed.
2. **Sequential Execution:** Do not start Phase 2 until Phase 1 is fully tested and compiling.
3. **Log Everything:** Add `console.log` statements in the Next.js API routes during the text extraction phase so we can verify the text is clean before sending it to the AI.