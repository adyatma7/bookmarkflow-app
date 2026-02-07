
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
    description: "Next.js gives you the best developer experience with all the features you need for production: hybrid static & server rendering, TypeScript support, smart bundling, route pre-fetching, and more. It is built on top of React and provides a powerful set of tools for modern web development.",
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
    title: "Advanced TypeScript Patterns (Medium Read)",
    url: "https://www.typescriptlang.org/docs/",
    description: "Advanced TypeScript patterns provide developers with powerful tools to build type-safe and maintainable applications. From mapped types and conditional types to template literal types, the language has evolved significantly. Understanding these features allows for more robust API designs. For instance, conditional types let you define types that depend on other types, which is essential for library authors. Mapped types allow you to transform existing types into new ones, like making all properties optional or read-only. Template literal types enable string manipulation at the type level, opening doors for type-safe routing and internationalization. Beyond these, utility types like Partial, Required, and Pick are everyday essentials. Mastering these advanced techniques ensures that your codebase remains flexible and resistant to runtime errors. As projects grow in complexity, the importance of a strict, well-defined type system becomes even more apparent. It serves as a form of documentation and a safety net that catches bugs during development rather than in production. By leveraging the full power of TypeScript, teams can move faster with higher confidence, knowing that the compiler has their back. This deep dive explores how these patterns can be applied in real-world scenarios to solve complex architectural challenges while keeping the code clean and predictable for other developers in the team.",
    status: "reading",
    tags: ["typescript", "programming", "architecture"],
    aiSummary: {
      shortSummary: "A guide to advanced TypeScript features like mapped and conditional types for building robust APIs.",
      bulletPoints: [
        "Deep dive into mapped and conditional types",
        "Practical examples of template literal types",
        "Strategies for maintaining large type-safe codebases"
      ]
    }
  },
  {
    title: "The Architecture of Modern Web Apps (Long Read)",
    url: "https://web.dev/patterns/",
    description: "Modern web application architecture has undergone a massive transformation over the last decade. We moved from simple server-side rendered pages to complex single-page applications, and now to a hybrid model that leverages the best of both worlds. This comprehensive guide explores the evolution of the web stack and how we arrived at today's standards. \n\n We start by looking at the importance of performance. In a world where milliseconds can mean the difference between a conversion and a bounce, optimizing the critical rendering path is paramount. We discuss strategies like code splitting, lazy loading, and aggressive caching. \n\n Next, we delve into the world of state management. Handling data consistency across multiple components in a large-scale application is one of the most difficult challenges in frontend engineering. We compare different approaches, from simple prop drilling to complex global state containers. \n\n Security is another major pillar of modern architecture. We cover essential topics like Cross-Site Scripting (XSS) prevention, Content Security Policy (CSP), and secure authentication flows. \n\n Furthermore, we explore the rise of Serverless and Edge computing. By moving logic closer to the user, we can drastically reduce latency and improve the perceived performance of our apps. \n\n Accessibility (a11y) is no longer an afterthought. We provide a checklist for ensuring your application is usable by everyone, regardless of how they navigate the web. \n\n We also touch upon the future of the web, including WebAssembly (Wasm) and the potential of AI-driven development. \n\n Finally, we conclude with a summary of best practices for building scalable, secure, and accessible applications in the modern era. This guide is intended for senior developers and architects who want a high-level view of the current landscape. \n\n By understanding these core concepts, you can build systems that are not only fast and functional today but also maintainable and extensible for the future needs of your business and users. Architecture is about making decisions that strike a balance between speed of delivery and long-term sustainability. It requires a deep understanding of the trade-offs involved in every technology choice we make as engineers in the fast-paced world of the web.",
    status: "to-read",
    tags: ["architecture", "web", "performance"],
    aiSummary: {
      shortSummary: "An in-depth exploration of modern web architecture, covering performance, state management, security, and the edge.",
      bulletPoints: [
        "Evolution of SSR, SPA, and Hybrid models",
        "Deep dive into performance optimization techniques",
        "Analysis of state management and security best practices",
        "Future trends in Edge computing and WebAssembly"
      ]
    }
  }
];
