# BookmarkFlow - AI-Powered Reading Manager

BookmarkFlow is a modern, real-time web application for managing reading lists with automated AI insights and a visual Kanban workflow.

## 🚀 Key Features

### 1. AI-Powered Summarization
- **Technology**: Built with Google Genkit and Gemini 2.0 Flash.
- **Automation**: Automatically generates a 1-2 sentence summary, 3-5 key takeaways, and relevant tags for every bookmark.
- **Async Execution**: AI processing happens in the background, ensuring the UI remains snappy and responsive.

### 2. Kanban Board Workflow
- **Visual Management**: Drag and drop bookmarks between "To Read", "Reading", and "Done" statuses.
- **Powered by @dnd-kit**: Smooth, accessible drag-and-drop experience.
- **Persistence**: Workflow states are saved instantly to Firestore.

### 3. Smart Reading Estimator
- **Sanitized word count**: A custom engine that strips URLs and noise to calculate real reading depth.
- **Classifications**: Automatically badges content as "Short", "Medium", or "Long" reads.
- **Database Driven**: Estimations are calculated at creation and stored in Firestore for instant loading.

### 4. Real-Time Dashboard
- **Instant Sync**: Real-time Firestore listeners ensure data is always up-to-date.
- **Search & Filter**: Search through titles, descriptions, and AI-generated tags instantly.
- **Sorted Views**: Column-specific sorting (Newest, Oldest, A-Z).

## 📊 Current Project Status

| Feature | Status | Description |
| :--- | :--- | :--- |
| **Firestore CRUD** | ✅ Complete | Full persistence for bookmarks under `users/demo-user/bookmarks`. |
| **AI Summarization** | ✅ Complete | Gemini-powered insights generated asynchronously on bookmark save. |
| **Kanban Board** | ✅ Complete | Drag-and-drop workflow with real-time status updates via `@dnd-kit`. |
| **Reading Length** | ✅ Complete | Custom text sanitizer and word-count estimator persisted in database. |
| **Search/Filter** | ✅ Complete | Client-side fuzzy search and column-level sorting implemented. |
| **Demo Mode** | ✅ Active | Hardcoded `demo-user` identity for rapid prototyping without Auth overhead. |
| **Sample Data** | ✅ Available | One-click population of high-quality test data (Short/Medium/Long reads). |

## 🛠 Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Database**: Firebase Firestore
- **AI Engine**: Google Genkit + Gemini 2.0 Flash
- **Styling**: Tailwind CSS + ShadCN UI
- **Drag & Drop**: @dnd-kit
- **Icons**: Lucide React

## 💡 Developer Context
- **Identity**: The app currently uses a hardcoded `demo-user` context.
- **Security Rules**: Rules are configured to strictly scope operations to the `demo-user` path.
- **Data Model**: Bookmarks are stored at `users/demo-user/bookmarks/{bookmarkId}`.
