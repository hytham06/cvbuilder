import {
  DEFAULT_RESUME_CONTENT,
  DEFAULT_RESUME_STYLE,
  type ResumeContent,
  type ResumeStyle,
  type ResumeTemplateId,
} from "@/types/resume";

export const VALID_TEMPLATES: ResumeTemplateId[] = [
  "arabic-rtl",
  "english-ltr",
  "bilingual",
];

export function isValidTemplate(value: unknown): value is ResumeTemplateId {
  return (
    typeof value === "string" &&
    VALID_TEMPLATES.includes(value as ResumeTemplateId)
  );
}

export function createDefaultResumeContent(options?: {
  fullName?: string | null;
  email?: string | null;
}): ResumeContent {
  return {
    ...DEFAULT_RESUME_CONTENT,
    personalInfo: {
      ...DEFAULT_RESUME_CONTENT.personalInfo,
      fullName: options?.fullName ?? "",
      email: options?.email ?? "",
      toggles: { ...DEFAULT_RESUME_CONTENT.personalInfo.toggles },
    },
    sectionOrder: [...DEFAULT_RESUME_CONTENT.sectionOrder],
    hiddenSections: [],
  };
}

export function createDefaultResumeStyle(): ResumeStyle {
  return { ...DEFAULT_RESUME_STYLE };
}
