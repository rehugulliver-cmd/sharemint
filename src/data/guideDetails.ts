import type { GuideDetail } from "@/types/guideDetail";

export const guideDetails: GuideDetail[] = [
  {
    slug: "complete-ai-business-toolkit",
    title: "The Complete AI Business Toolkit",
    category: "Artificial Intelligence",
    price: 79,
    rating: 4.9,
    reviewCount: 324,
    summary:
      "Everything you need to launch, automate, and scale an AI-powered business — from prompt engineering to revenue-generating workflows.",
    description: `The Complete AI Business Toolkit is your all-in-one roadmap to building a profitable business powered by artificial intelligence. Whether you're a solo entrepreneur, freelancer, or small business owner, this guide walks you through every step of integrating AI into your operations.

You'll learn how to identify high-value use cases for AI in your industry, build automated workflows that save 15+ hours per week, and create digital products that generate passive income. We cover the tools, strategies, and real-world case studies that top creators use to earn $5K–$20K per month with AI.

Inside, you'll discover proven frameworks for prompt engineering, content creation pipelines, client acquisition automation, and scalable product launches. No coding experience required — every workflow includes step-by-step instructions with screenshots and templates you can copy immediately.

This isn't theory. It's a practical, battle-tested system built from 3 years of running AI-powered businesses and coaching 500+ entrepreneurs through the process.`,
    coverGradient: "from-violet-600 via-indigo-600 to-blue-600",
    thumbnailGradients: [
      "from-violet-600 via-indigo-600 to-blue-600",
      "from-fuchsia-500 via-purple-500 to-indigo-500",
      "from-cyan-500 via-blue-500 to-indigo-500",
      "from-indigo-500 via-violet-500 to-purple-500",
    ],
    isBestseller: true,
    affiliateAvailable: true,
    learningOutcomes: [
      "Master AI prompting techniques for business applications",
      "Build passive income streams with AI-generated products",
      "Create automated marketing funnels that convert 24/7",
      "Design workflow automations that save 15+ hours per week",
      "Launch and sell digital products using AI tools",
      "Write high-converting sales copy with ChatGPT and Claude",
      "Build a client acquisition system powered by AI outreach",
      "Scale content production across multiple platforms",
      "Set up AI chatbots for customer support and lead gen",
      "Develop a 90-day action plan for your AI business",
    ],
    audiences: [
      {
        id: "beginners",
        title: "Beginners",
        description: "New to AI? Start from zero with clear, jargon-free lessons.",
        icon: "🌱",
      },
      {
        id: "business-owners",
        title: "Business Owners",
        description: "Automate operations and unlock new revenue channels.",
        icon: "💼",
      },
      {
        id: "creators",
        title: "Creators",
        description: "Produce more content, faster, without sacrificing quality.",
        icon: "🎨",
      },
      {
        id: "students",
        title: "Students",
        description: "Gain in-demand AI skills that employers are hiring for.",
        icon: "📚",
      },
      {
        id: "professionals",
        title: "Professionals",
        description: "Level up your career with AI-powered productivity systems.",
        icon: "🚀",
      },
    ],
    includedItems: [
      "186-page PDF Guide",
      "Bonus Prompt Template Library (120+ prompts)",
      "Workflow Automation Worksheets",
      "90-Day Action Plan Checklist",
      "Notion Business Tracker Template",
      "Lifetime Updates & New Chapters",
    ],
    creator: {
      name: "Sarah Thompson",
      initials: "ST",
      avatarColor: "bg-indigo-500",
      verified: true,
      bio: "Sarah Thompson is an AI business strategist and digital product creator with over 8 years of experience helping entrepreneurs leverage technology for growth. She has sold 12,000+ guides and coached 500+ students through her AI business programs.",
      productCount: 14,
      averageRating: 4.9,
      followers: 8420,
    },
    reviews: [
      {
        id: "r1",
        name: "Marcus Webb",
        rating: 5,
        date: "March 12, 2026",
        text: "This guide completely changed how I run my consulting business. I automated my proposal writing and client onboarding in the first week. Already saved 10+ hours and landed two new clients using the outreach templates.",
        verifiedPurchase: true,
      },
      {
        id: "r2",
        name: "Priya Sharma",
        rating: 5,
        date: "February 28, 2026",
        text: "Best AI business resource I've found. The prompt library alone is worth the price. Sarah explains complex concepts in a way that's actually actionable. My Notion workspace has never been this organized.",
        verifiedPurchase: true,
      },
      {
        id: "r3",
        name: "James Okonkwo",
        rating: 5,
        date: "February 15, 2026",
        text: "I was skeptical about another AI guide, but this one delivers. The 90-day action plan kept me accountable and I launched my first digital product in 6 weeks. Made back the cost 10x over.",
        verifiedPurchase: true,
      },
      {
        id: "r4",
        name: "Emily Watson",
        rating: 4,
        date: "January 30, 2026",
        text: "Excellent content and very thorough. Some sections on automation tools felt slightly dated but the core strategies are solid. The worksheets are incredibly helpful for planning.",
        verifiedPurchase: true,
      },
      {
        id: "r5",
        name: "David Kim",
        rating: 5,
        date: "January 18, 2026",
        text: "As a freelancer, this gave me a clear path to productizing my services with AI. The marketing funnel chapter alone helped me set up an email sequence that converts at 8%. Highly recommend.",
        verifiedPurchase: true,
      },
      {
        id: "r6",
        name: "Luna Martinez",
        rating: 5,
        date: "December 22, 2025",
        text: "Sarah's teaching style is clear and practical. I love that every chapter ends with action steps. Built my entire content calendar system from this guide and it runs on autopilot now.",
        verifiedPurchase: true,
      },
      {
        id: "r7",
        name: "Michael Brooks",
        rating: 4,
        date: "December 8, 2025",
        text: "Great guide for beginners and intermediate users. The case studies were inspiring and the templates saved me hours. Would love even more advanced automation examples in a future update.",
        verifiedPurchase: true,
      },
      {
        id: "r8",
        name: "Aroha Te Kanawa",
        rating: 5,
        date: "November 19, 2025",
        text: "Finally an AI guide that focuses on real business outcomes, not just cool demos. Used the client acquisition system to grow my agency pipeline by 40% in two months. Worth every dollar.",
        verifiedPurchase: true,
      },
    ],
    metadata: {
      licenseType: "Personal & Commercial Use",
      lastUpdated: "March 2026",
      language: "English",
      difficulty: "Beginner to Intermediate",
      pages: 186,
      fileSize: "24 MB",
    },
    relatedGuideIds: ["2", "9", "20", "19"],
  },
];

export function getGuideBySlug(slug: string): GuideDetail | undefined {
  return guideDetails.find((g) => g.slug === slug);
}

export function getAllGuideSlugs(): string[] {
  return guideDetails.map((g) => g.slug);
}
