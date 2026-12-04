import {
  DEFAULT_RESUME_CONTENT,
  DEFAULT_RESUME_STYLE,
  DEFAULT_SECTION_ORDER,
  type ResumeContent,
  type ResumeSectionKey,
  type ResumeStyle,
} from "@/types/resume";

export function createItemId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `item_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeResumeContent(raw: unknown): ResumeContent {
  const input = (raw && typeof raw === "object" ? raw : {}) as Partial<ResumeContent>;
  const personal = (
    input.personalInfo && typeof input.personalInfo === "object"
      ? input.personalInfo
      : {}
  ) as Partial<ResumeContent["personalInfo"]>;
  const toggles = (
    personal.toggles && typeof personal.toggles === "object"
      ? personal.toggles
      : {}
  ) as Partial<ResumeContent["personalInfo"]["toggles"]>;

  const rawOrder = Array.isArray(input.sectionOrder) ? input.sectionOrder : [];
  const validSet = new Set<ResumeSectionKey>(DEFAULT_SECTION_ORDER);
  const seen = new Set<ResumeSectionKey>();
  const normalizedOrder: ResumeSectionKey[] = [];

  for (const key of rawOrder) {
    if (validSet.has(key) && !seen.has(key)) {
      seen.add(key);
      normalizedOrder.push(key);
    }
  }
  for (const key of DEFAULT_SECTION_ORDER) {
    if (!seen.has(key)) {
      normalizedOrder.push(key);
    }
  }

  const rawHidden = Array.isArray(input.hiddenSections)
    ? input.hiddenSections
    : [];
  const hiddenSections = rawHidden.filter((key): key is ResumeSectionKey =>
    validSet.has(key)
  );

  return {
    personalInfo: {
      ...DEFAULT_RESUME_CONTENT.personalInfo,
      ...personal,
      toggles: {
        ...DEFAULT_RESUME_CONTENT.personalInfo.toggles,
        ...toggles,
      },
    },
    summary: typeof input.summary === "string" ? input.summary : "",
    summaryEn: typeof input.summaryEn === "string" ? input.summaryEn : "",
    experience: Array.isArray(input.experience) ? input.experience : [],
    education: Array.isArray(input.education) ? input.education : [],
    skills: Array.isArray(input.skills) ? input.skills : [],
    projects: Array.isArray(input.projects) ? input.projects : [],
    certifications: Array.isArray(input.certifications)
      ? input.certifications
      : [],
    courses: Array.isArray(input.courses) ? input.courses : [],
    languages: Array.isArray(input.languages) ? input.languages : [],
    sectionOrder: normalizedOrder,
    hiddenSections,
  };
}

export function normalizeResumeStyle(raw: unknown): ResumeStyle {
  const input = (raw && typeof raw === "object" ? raw : {}) as Partial<ResumeStyle>;
  return {
    accentColor:
      typeof input.accentColor === "string" && input.accentColor.trim()
        ? input.accentColor
        : DEFAULT_RESUME_STYLE.accentColor,
    fontFamily:
      input.fontFamily === "Cairo" ||
      input.fontFamily === "Tajawal" ||
      input.fontFamily === "Noto Sans Arabic"
        ? input.fontFamily
        : DEFAULT_RESUME_STYLE.fontFamily,
    fontSize:
      input.fontSize === "sm" ||
      input.fontSize === "md" ||
      input.fontSize === "lg"
        ? input.fontSize
        : DEFAULT_RESUME_STYLE.fontSize,
    spacing:
      input.spacing === "compact" ||
      input.spacing === "normal" ||
      input.spacing === "relaxed"
        ? input.spacing
        : DEFAULT_RESUME_STYLE.spacing,
  };
}
