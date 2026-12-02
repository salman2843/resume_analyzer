type MatchProfileInput = {
  resumeText?: string | null;
  strengths?: unknown;
  weaknesses?: unknown;
  suggestions?: unknown;
};

export type MatchProfile = {
  keywords: string[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  summary: string;
};

export type JobMatchResult = {
  id: string;
  title: string;
  company: string;
  location: string;
  applyUrl: string;
  description: string;
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  fitSummary: string;
};

const stopWords = new Set([
  "about",
  "across",
  "after",
  "also",
  "and",
  "are",
  "based",
  "before",
  "business",
  "can",
  "candidate",
  "clear",
  "company",
  "deliver",
  "description",
  "details",
  "experience",
  "from",
  "has",
  "have",
  "into",
  "job",
  "more",
  "must",
  "need",
  "needs",
  "role",
  "should",
  "skills",
  "team",
  "that",
  "the",
  "this",
  "with",
  "work",
  "your"
]);

const sampleJobs = [
  {
    id: "frontend-product-engineer",
    title: "Frontend product engineer",
    company: "BrightLayer",
    location: "Remote",
    applyUrl: "https://www.linkedin.com/jobs/search/?keywords=frontend%20product%20engineer",
    description: "Build React interfaces, improve product workflows, and collaborate with design and API teams.",
    keywords: ["react", "typescript", "frontend", "ui", "api", "product", "design", "javascript"]
  },
  {
    id: "full-stack-developer",
    title: "Full-stack developer",
    company: "Northstar Labs",
    location: "Hybrid",
    applyUrl: "https://www.linkedin.com/jobs/search/?keywords=full%20stack%20developer",
    description: "Create full-stack features with server APIs, database models, authentication, and polished user flows.",
    keywords: ["typescript", "node", "express", "api", "database", "auth", "react", "full-stack"]
  },
  {
    id: "data-analyst",
    title: "Data analyst",
    company: "MetricWorks",
    location: "On-site",
    applyUrl: "https://www.linkedin.com/jobs/search/?keywords=data%20analyst",
    description: "Analyze datasets, build reports, explain trends, and support business decisions with clear insights.",
    keywords: ["sql", "python", "analytics", "dashboard", "reporting", "excel", "data", "metrics"]
  },
  {
    id: "backend-api-engineer",
    title: "Backend API engineer",
    company: "SignalForge",
    location: "Remote",
    applyUrl: "https://www.linkedin.com/jobs/search/?keywords=backend%20api%20engineer",
    description: "Own scalable APIs, authentication, integrations, and database-backed services for customer workflows.",
    keywords: ["node", "express", "api", "database", "postgresql", "auth", "backend", "service"]
  }
];

function toStringList(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 2 && !stopWords.has(word));
}

function uniqueTopWords(parts: string[], limit: number) {
  const counts = new Map<string, number>();

  for (const part of parts) {
    for (const word of tokenize(part)) {
      counts.set(word, (counts.get(word) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word]) => word);
}

export function buildMatchProfile(input: MatchProfileInput): MatchProfile {
  const strengths = toStringList(input.strengths);
  const weaknesses = toStringList(input.weaknesses);
  const suggestions = toStringList(input.suggestions);
  const keywords = uniqueTopWords([input.resumeText || "", ...strengths, ...weaknesses, ...suggestions], 28);

  return {
    keywords,
    strengths,
    weaknesses,
    suggestions,
    summary: strengths[0] || suggestions[0] || "Profile ready for job matching."
  };
}

export function normalizeMatchProfile(value: unknown, fallback: MatchProfileInput): MatchProfile {
  if (value && typeof value === "object" && Array.isArray((value as MatchProfile).keywords)) {
    const profile = value as MatchProfile;

    return {
      keywords: profile.keywords.filter((item) => typeof item === "string"),
      strengths: toStringList(profile.strengths),
      weaknesses: toStringList(profile.weaknesses),
      suggestions: toStringList(profile.suggestions),
      summary: typeof profile.summary === "string" ? profile.summary : "Profile ready for job matching."
    };
  }

  return buildMatchProfile(fallback);
}

function scoreKeywords(profileKeywords: string[], jobKeywords: string[]) {
  const profileSet = new Set(profileKeywords);
  const matchedKeywords = jobKeywords.filter((keyword) => profileSet.has(keyword));
  const missingKeywords = jobKeywords.filter((keyword) => !profileSet.has(keyword));
  const matchScore = Math.min(96, Math.round((matchedKeywords.length / Math.max(jobKeywords.length, 1)) * 100 + Math.min(profileKeywords.length, 12)));

  return { matchScore, matchedKeywords, missingKeywords };
}

export function matchJobsFromProfile(profile: MatchProfile, jobDescription?: string): JobMatchResult[] {
  const customKeywords = uniqueTopWords([jobDescription || ""], 14);
  const jobs = jobDescription?.trim()
    ? [
        {
          id: "target-job",
          title: "Target job description",
          company: "Custom role",
          location: "Provided by you",
          applyUrl: "https://www.linkedin.com/jobs/search/",
          description: jobDescription.trim().slice(0, 180),
          keywords: customKeywords
        },
        ...sampleJobs
      ]
    : sampleJobs;

  return jobs
    .map((job) => {
      const { matchScore, matchedKeywords, missingKeywords } = scoreKeywords(profile.keywords, job.keywords);

      return {
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        applyUrl: job.applyUrl,
        description: job.description,
        matchScore,
        matchedKeywords,
        missingKeywords: missingKeywords.slice(0, 5),
        fitSummary:
          matchScore >= 75
            ? "Strong fit based on saved resume analysis."
            : matchScore >= 45
              ? "Partial fit with a few keyword gaps."
              : "Lower fit until the resume targets this role more directly."
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 4);
}
