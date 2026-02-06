
import type { BookmarkStatus, AiSummary } from "@/types/bookmark";

export interface SampleBookmark {
  title: string;
  url: string;
  description: string;
  status: BookmarkStatus;
  tags: string[];
  aiSummary: AiSummary;
}

export const SAMPLE_BOOKMARKS: SampleBookmark[] = [
  {
    title: "Next.js - The React Framework",
    url: "https://nextjs.org",
    description: "Next.js gives you the best developer experience with all the features you need for production: hybrid static & server rendering, TypeScript support, smart bundling, route pre-fetching, and more.",
    status: "done",
    tags: ["framework", "react", "nextjs"],
    aiSummary: {
      shortSummary: "A comprehensive React framework for building high-performance web applications with server-side rendering.",
      bulletPoints: [
        "Optimized for SEO and performance",
        "Built-in support for TypeScript and CSS modules",
        "Features both App and Pages router paradigms"
      ]
    }
  },
  {
    title: "Tailwind CSS - Rapid UI Development",
    url: "https://tailwindcss.com",
    description: "A utility-first CSS framework packed with classes like flex, pt-4, text-center and rotate-90 that can be composed to build any design, directly in your markup.",
    status: "reading",
    tags: ["styling", "css", "productivity"],
    aiSummary: {
      shortSummary: "A modern utility-first CSS framework designed for fast and flexible UI development without leaving your HTML.",
      bulletPoints: [
        "Highly customizable design system",
        "Small production bundles via PurgeCSS",
        "Extensive documentation and community plugins"
      ]
    }
  },
  {
    title: "Firebase - App Development Platform",
    url: "https://firebase.google.com",
    description: "Firebase provides the tools and infrastructure you need to develop, grow, and monetize your app, with features like hosting, database, and auth.",
    status: "to-read",
    tags: ["backend", "google", "cloud"],
    aiSummary: {
      shortSummary: "A powerful Backend-as-a-Service (BaaS) platform by Google offering managed database and authentication services.",
      bulletPoints: [
        "Real-time data synchronization with Firestore",
        "Seamless static and dynamic web hosting",
        "Robust authentication providers out of the box"
      ]
    }
  }
];
