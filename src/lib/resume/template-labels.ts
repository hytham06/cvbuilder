import type {
  LanguageProficiency,
  ResumeSectionKey,
  ResumeTemplateId,
} from "@/types/resume";

interface TemplateLabels {
  dir: "rtl" | "ltr";
  sections: Record<ResumeSectionKey, string>;
  present: string;
  gpa: string;
  hours: string;
  nationality: string;
  dateOfBirth: string;
  maritalStatus: string;
  credential: string;
  proficiency: Record<LanguageProficiency, string>;
}

const ARABIC_LABELS: TemplateLabels = {
  dir: "rtl",
  sections: {
    summary: "الملخص المهني",
    experience: "الخبرات العملية",
    education: "التعليم والمؤهلات",
    skills: "المهارات",
    projects: "المشاريع",
    certifications: "الشهادات المهنية",
    courses: "الدورات التدريبية",
    languages: "اللغات",
  },
  present: "حتى الآن",
  gpa: "المعدل:",
  hours: "ساعة",
  nationality: "الجنسية:",
  dateOfBirth: "تاريخ الميلاد:",
  maritalStatus: "الحالة الاجتماعية:",
  credential: "رابط الشهادة",
  proficiency: {
    native: "اللغة الأم",
    fluent: "طلاقة",
    advanced: "متقدم",
    intermediate: "متوسط",
    basic: "مبتدئ",
  },
};

const ENGLISH_LABELS: TemplateLabels = {
  dir: "ltr",
  sections: {
    summary: "Professional Summary",
    experience: "Work Experience",
    education: "Education",
    skills: "Skills",
    projects: "Projects",
    certifications: "Certifications",
    courses: "Training Courses",
    languages: "Languages",
  },
  present: "Present",
  gpa: "GPA:",
  hours: "hrs",
  nationality: "Nationality:",
  dateOfBirth: "DOB:",
  maritalStatus: "Marital Status:",
  credential: "Credential",
  proficiency: {
    native: "Native",
    fluent: "Fluent",
    advanced: "Advanced",
    intermediate: "Intermediate",
    basic: "Basic",
  },
};

const BILINGUAL_LABELS: TemplateLabels = {
  dir: "rtl",
  sections: {
    summary: "الملخص المهني | Professional Summary",
    experience: "الخبرات العملية | Work Experience",
    education: "التعليم | Education",
    skills: "المهارات | Skills",
    projects: "المشاريع | Projects",
    certifications: "الشهادات المهنية | Certifications",
    courses: "الدورات التدريبية | Courses",
    languages: "اللغات | Languages",
  },
  present: "حتى الآن / Present",
  gpa: "GPA / المعدل:",
  hours: "hrs / ساعة",
  nationality: "الجنسية / Nationality:",
  dateOfBirth: "تاريخ الميلاد / DOB:",
  maritalStatus: "الحالة الاجتماعية / Marital Status:",
  credential: "Credential / الشهادة",
  proficiency: {
    native: "اللغة الأم (Native)",
    fluent: "طلاقة (Fluent)",
    advanced: "متقدم (Advanced)",
    intermediate: "متوسط (Intermediate)",
    basic: "مبتدئ (Basic)",
  },
};

export function getTemplateLabels(template: ResumeTemplateId): TemplateLabels {
  if (template === "english-ltr") return ENGLISH_LABELS;
  if (template === "bilingual") return BILINGUAL_LABELS;
  return ARABIC_LABELS;
}
