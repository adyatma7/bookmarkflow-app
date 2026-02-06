# **App Name**: BookmarkFlow

## Core Features:

- Bookmark Saving: Save website URLs to Firestore with a title and short description.
- Bookmark Display: Display saved bookmarks in a dashboard using a clear and concise layout.
- Auto-Summarization (AI-Powered): Use Google Gemini API to generate a summary of the saved URL content. Use Gemini as a tool that attempts to create summaries where possible.
- Categorization and Tagging: Allow users to assign categories and tags to bookmarks for better organization. Categories are pre-defined.
- Search Functionality: Implement a search bar to quickly find bookmarks by title, description, or tags.
- Bookmark Deletion: Provide a straightforward way to delete unwanted bookmarks from Firestore.

## Style Guidelines:

- Primary color: Deep purple (#6750A4) to give a sophisticated and focused feel that hints at intellectual exploration.
- Background color: Very light lavender (#F3EFFC). The background shares the purple hue of the primary color, but at low saturation and high brightness.
- Accent color: Soft blue (#678FB4), placed approximately 30 degrees 'left' of the primary color on the color wheel. Significantly different in both brightness and saturation, the blue provides excellent contrast.
- Headline font: 'Space Grotesk' sans-serif font to emphasize its modern UI. Body Font: 'Inter' to increase readability of text-heavy content. Note: currently only Google Fonts are supported.
- Clean and intuitive layout using Tailwind CSS grid and flexbox for responsiveness.
- Use minimalist, consistent icons from a library like Remix Icon or Material Design Icons for visual clarity.
- Subtle transition animations for bookmark loading and saving states using framer-motion or CSS transitions.