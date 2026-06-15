# 📚 BookmarkFlow

> **Your personal reading list, supercharged with AI.**  
> Save anything. Understand everything. Read at your own pace.

---

## 🤔 The Problem (and the Solution)

You know how you keep sending yourself links to read later... and then *never actually read them*? The list just gets longer, and looking at it becomes overwhelming.

**BookmarkFlow** solves that. It's a personal app built specifically to make reading **manageable, visual, and entirely stress-free**. It does the heavy lifting for you by:

1. **Saving links and documents** in one visual place.
2. **Having an AI read them first** to give you a 2-sentence summary and bullet points.
3. **Estimating exactly how long it will take to read**, so you can plan your focus time.
4. **Letting you drag-and-drop** articles like tasks on a board.

Think of it like a smart bookmark folder that actually *helps* you use what you saved.

---

## ✨ Features Built For Your Brain

BookmarkFlow was built with **accessibility and neurodivergent readers in mind**, focusing on visual organization and reducing cognitive overload.

### ⏱️ Read Time Estimator
Every bookmark automatically calculates how long it will take to read (e.g., **"5 min Read"**). 
* **Why it helps:** If you struggle with executive dysfunction or starting tasks, knowing exactly how much time an article requires helps you decide *right now* if you have the focus for it.

### 📋 Visual Kanban Board
Instead of an endless, overwhelming list of links, organize your reading visually into three columns: **To Read**, **Reading**, and **Done**. Just drag and drop!

### 🤖 Your AI "Intern" (Local & Private)
When you save something, the app runs it through a small, local AI model (`phi4-mini`) running completely on your own computer. It gives you:
- **A 1-2 sentence summary** — "What is this actually about?"
- **Bullet point highlights** — The 2-3 most important things in the document.
* **Why it helps:** You can skim the summary to decide if an article is actually worth your energy before committing to reading the whole thing.

### 🌙 High-Contrast "Swiss Style" Dark Mode
Toggle between Light mode, System, or a true **OLED Black Dark Mode**. The app uses a brutalist, high-contrast "Swiss Style" design with razor-sharp edges and pure red accents to keep things clean and distraction-free.

### 📖 Built-In Distraction-Free Reader
Click any bookmark to open a clean reading view right inside the app. No ads, no popups, no chaotic website layouts—just pure text formatting.

### 📎 Save Anything (Even Images!)
Paste a URL, upload a PDF, or even upload a screenshot of a document. The app has built-in OCR (Optical Character Recognition) to magically pull the text right out of your images.

---

## 🎒 Quick Tutorial: How to use BookmarkFlow

Using the app is incredibly simple.

**Step 1: Save something you want to read.**
Click the "+" button in the top corner. You can paste a web link, or upload a PDF/Image file. Click "Save Bookmark".

**Step 2: Let the AI do the work.**
Wait a few seconds. The app will secretly visit the website (or read your image), extract all the text, and write a neat little summary card for you on your dashboard.

**Step 3: Plan your reading.**
Look at the card. Does the summary sound interesting? Does the "X min Read" badge fit into your current free time? If yes, drag the card into the **"Reading"** column!

**Step 4: Read without distractions.**
Click the "Read Document" icon (the little open book) on the card. The app will open the clean, text-only version of the article. When you're finished, drag it to the **"Done"** column and enjoy the dopamine hit! ✅

---

## 🧰 Tech Stack (For the Curious)

> *Think of this like the "what's under the hood" section of a phone spec sheet. You don't need to understand all of it to use the app, but it's good to know what powers it!*

| Part | Technology | What it does |
|---|---|---|
| **Framework** | Next.js 15 | The engine that runs the web app. |
| **Database** | SQLite (via Prisma) | A local database file — your data never leaves your computer! |
| **AI Brain** | Google Genkit + Ollama | Orchestrates the `phi4-mini` AI model entirely offline. |
| **Image Reading** | Tesseract.js | An offline engine for reading text out of images. |
| **Design** | Tailwind CSS + ShadCN UI | Makes the app look beautiful, clean, and responsive. |
| **Drag & Drop** | `@dnd-kit` | Powers the smooth Kanban board interactions. |
| **Dark Mode** | `next-themes` | Seamlessly toggles the high-contrast OLED Dark Mode. |

---

## 🚀 Getting Started (Installation)

### What you need first
1. [Node.js](https://nodejs.org/) (v18 or newer) installed on your computer.
2. [Ollama](https://ollama.ai/) installed and running.
3. Open your terminal and pull the AI model by typing: `ollama pull phi4-mini`

### Installation Steps

```bash
# 1. Download the code
git clone <your-repo-url>
cd bookmarkflow-app

# 2. Install the required packages
npm install

# 3. Set up your local database
npx prisma migrate dev

# 4. Start the app!
npm run dev
```

Then open your web browser and go to [http://localhost:9002](http://localhost:9002). That's it!

---

## 🔌 Advanced: Using Google Colab for Massive AI Models

If you want to use incredibly powerful models (like `Llama-3-70B` for Summaries or `Qwen-VL` for OCR) but your local computer can't handle them, you can spin them up on Google Colab and connect them directly to BookmarkFlow!

1. Open the **Settings Menu** (Gear icon) in BookmarkFlow.
2. Paste your API URLs (e.g., an `ngrok` URL from your Colab notebook) into the respective fields. BookmarkFlow will instantly start routing data to your cloud models instead of your local machine.

### Python API Templates for Colab

**1. Text Summarization API Template** *(Expects a JSON `POST` with `rawText`)*
```python
from fastapi import FastAPI
from pydantic import BaseModel
import uvicorn
from pyngrok import ngrok

app = FastAPI()

class InsightRequest(BaseModel):
    rawText: str

@app.post("/summarize")
async def process_insight(req: InsightRequest):
    # Run your massive LLM here
    return {
        "shortSummary": "This is a brilliantly generated summary from Colab.",
        "bulletPoints": ["Key takeaway 1", "Key takeaway 2"]
    }

public_url = ngrok.connect(8000)
print(f"Paste this URL into the App Settings: {public_url}/summarize")
uvicorn.run(app, host="0.0.0.0", port=8000)
```

**2. Image OCR API Template** *(Expects a `POST` with a `multipart/form-data` file)*
```python
from fastapi import FastAPI, UploadFile, File
import uvicorn
from pyngrok import ngrok

app = FastAPI()

@app.post("/ocr")
async def process_ocr(file: UploadFile = File(...)):
    image_bytes = await file.read()
    # Run your heavy vision model here
    return {"text": "Text extracted by Colab model!"}

public_url = ngrok.connect(8000)
print(f"Paste this URL into the App Settings: {public_url}/ocr")
uvicorn.run(app, host="0.0.0.0", port=8000)
```

---

## 💼 About This Project

This app was built as a portfolio project demonstrating:
- **Full-stack Next.js architecture** with Server Actions.
- **Local, Offline AI integration** (Zero cloud API costs).
- **Thoughtful UX & Accessibility** — Designed specifically to reduce cognitive load and help neurodivergent users actually consume the content they save.

*Made with ☕, hyperfocus, and a healthy obsession with reading lists.*
