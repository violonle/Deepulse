export type SignalCategory =
  | "ai"
  | "ev"
  | "energy"
  | "climate_tech"
  | "robotics"
  | "semiconductors"
  | "space";

export type UserPlan = "free" | "premium" | "pro" | "intelligence";

export type ArticleStatus = "pending" | "processed" | "failed";

export interface Signal {
  id: string;
  slug: string;
  articleId: string;
  category: SignalCategory;
  summary: string;
  whyItMatters: { points: string[] };
  tags: string[];
  entities?: {
    companies: string[];
    people: string[];
    technologies: string[];
    countries: string[];
  };
  importanceScore: number;
  noveltyScore: number;
  trendScore: number;
  recencyScore: number;
  overallScore: number;
  viewCount: number;
  createdAt: Date;
}

export interface SignalWithSource extends Signal {
  article: {
    title: string;
    url: string;
    publishedAt: Date;
    source: {
      name: string;
    };
  };
}

export interface Topic {
  id: string;
  name: string;
  slug: string;
  description?: string;
  category?: SignalCategory;
  signalCount: number;
  isTrending: boolean;
}

export interface Trend {
  id: string;
  name: string;
  slug: string;
  description?: string;
  category?: SignalCategory;
  signalCount: number;
  momentumScore: number;
  isActive: boolean;
}
