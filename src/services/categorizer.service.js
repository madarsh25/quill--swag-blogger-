export const CATEGORIES = ["tech", "college", "career", "interviews", "experiences", "fun"];

const CATEGORY_KEYWORDS = {
  interviews: [
    "interview", "interviews", "leetcode", "system design", "oa", "online assessment",
    "coding round", "hr round", "technical round", "offer", "rejected", "rejection",
    "whiteboard", "behavioral", "faang", "dsa", "interview-prep", "coding-interview",
  ],
  college: [
    "college", "university", "campus", "hostel", "semester", "exam", "exams", "cgpa",
    "gpa", "professor", "dorm", "freshman", "sophomore", "graduation", "degree",
    "student life", "student", "students", "btech", "cs major", "undergrad", "phd",
    "thesis", "academia", "academic", "homework", "calculus", "linear-algebra", "math",
  ],
  career: [
    "career", "internship", "internships", "intern", "placement", "placements",
    "job", "jobs", "resume", "cv", "layoff", "layoffs", "promotion", "salary",
    "compensation", "hiring", "recruiter", "onboarding", "switching", "manager",
    "workplace", "coworker", "colleague", "remote-work", "freelance", "productivity",
  ],
  tech: [
    "programming", "software", "engineering", "ai", "artificial intelligence", "llm",
    "machine learning", "cybersecurity", "security", "startup", "startups", "code",
    "developer", "javascript", "python", "rust", "linux", "database", "cloud",
    "docker", "kubernetes", "api", "open source", "react", "node", "web", "webdev",
    "typescript", "ubuntu", "algorithms", "data-structures", "devops", "tutorial",
  ],
  experiences: [
    "experience", "experiences", "journey", "lesson", "lessons", "failure", "mistake",
    "learned", "reflection", "story", "personal", "burnout", "mental health",
    "achievement", "regret", "advice", "years ago", "my life", "life-lessons",
    "beginners", "career-change",
  ],
  fun: [
    "funny", "hilarious", "meme", "joke", "weird", "crazy", "entertaining",
    "ridiculous", "lol", "humor", "comedy", "absurd", "unexpected", "til",
    "watercooler", "discuss", "weekend", "hobbies",
  ],
};

export const categorizeArticle = ({ title = "", description = "", tags = [], hint = "" }) => {
  const text = `${title} ${description}`.toLowerCase();
  const normalizedTags = Array.isArray(tags)
    ? tags.map((t) => String(t).toLowerCase().trim()).filter(Boolean)
    : [];

  const scores = {};
  const matchedCategories = [];

  for (const category of CATEGORIES) {
    let score = 0;

    for (const tag of normalizedTags) {
      for (const kw of CATEGORY_KEYWORDS[category]) {
        if (tag === kw || tag.includes(kw)) {
          score += 3;
        }
      }
    }

    for (const kw of CATEGORY_KEYWORDS[category]) {
      if (text.includes(kw)) {
        score += kw.includes(" ") ? 2 : 1;
      }
    }

    if (score > 0) {
      scores[category] = score;
      matchedCategories.push(category);
    }
  }

  let primary = null;
  let bestScore = 0;
  for (const category of CATEGORIES) {
    if ((scores[category] || 0) > bestScore) {
      bestScore = scores[category];
      primary = category;
    }
  }

  if (!primary && hint) {
    const normalizedHint = hint.toLowerCase();
    if (CATEGORIES.includes(normalizedHint)) {
      primary = normalizedHint;
    }
  }

  if (!primary) {
    primary = "tech";
  }

  if (!matchedCategories.includes(primary)) {
    matchedCategories.unshift(primary);
  }

  return { category: primary, tags: matchedCategories };
};
