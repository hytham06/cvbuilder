export type ResumeTemplateId = 'arabic-rtl' | 'english-ltr' | 'bilingual';

export type ResumeFontFamily = 'Cairo' | 'Tajawal' | 'Noto Sans Arabic';

export type ResumeFontSize = 'sm' | 'md' | 'lg';

export type ResumeSpacing = 'compact' | 'normal' | 'relaxed';

export type ResumeSectionKey =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'courses'
  | 'languages';

export interface ResumeStyle {
  accentColor: string;
  fontFamily: ResumeFontFamily;
  fontSize: ResumeFontSize;
  spacing: ResumeSpacing;
}

export interface RegionalFieldToggles {
  showPhoto: boolean;
  showNationality: boolean;
  showDateOfBirth: boolean;
  showMaritalStatus: boolean;
}

export interface PersonalInfo {
  fullName: string;
  fullNameEn?: string;
  jobTitle: string;
  jobTitleEn?: string;
  email: string;
  phone: string;
  location: string;
  locationEn?: string;
  linkedin?: string;
  website?: string;
  photoUrl?: string;
  nationality?: string;
  nationalityEn?: string;
  dateOfBirth?: string;
  maritalStatus?: string;
  maritalStatusEn?: string;
  toggles: RegionalFieldToggles;
}

export interface ExperienceItem {
  id: string;
  jobTitle: string;
  jobTitleEn?: string;
  company: string;
  companyEn?: string;
  location?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  degreeEn?: string;
  institution: string;
  institutionEn?: string;
  location?: string;
  startDate: string;
  endDate?: string;
  gpa?: string;
  details?: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  categoryEn?: string;
  items: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  nameEn?: string;
  role?: string;
  url?: string;
  startDate?: string;
  endDate?: string;
  bullets: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date?: string;
  credentialUrl?: string;
}

export interface CourseItem {
  id: string;
  name: string;
  provider: string;
  date?: string;
  hours?: string;
}

export type LanguageProficiency =
  | 'native'
  | 'fluent'
  | 'advanced'
  | 'intermediate'
  | 'basic';

export interface LanguageItem {
  id: string;
  name: string;
  nameEn?: string;
  proficiency: LanguageProficiency;
}

export interface ResumeContent {
  personalInfo: PersonalInfo;
  summary: string;
  summaryEn?: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  courses: CourseItem[];
  languages: LanguageItem[];
  sectionOrder: ResumeSectionKey[];
  hiddenSections: ResumeSectionKey[];
}

export interface ResumeRecord {
  id: string;
  user_id: string;
  title: string;
  template: ResumeTemplateId;
  content: ResumeContent;
  style: ResumeStyle;
  created_at: string;
  updated_at: string;
}

export const DEFAULT_SECTION_ORDER: ResumeSectionKey[] = [
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'courses',
  'languages',
];

export const ATS_ACCENT_PRESETS = [
  { name: 'Navy Slate', value: '#1e3a5f' },
  { name: 'Emerald Deep', value: '#065f46' },
  { name: 'Charcoal', value: '#1f2937' },
  { name: 'Burgundy', value: '#7f1d1d' },
  { name: 'Royal Indigo', value: '#312e81' },
  { name: 'Pure Black', value: '#111827' },
] as const;

export const DEFAULT_RESUME_STYLE: ResumeStyle = {
  accentColor: '#1e3a5f',
  fontFamily: 'Cairo',
  fontSize: 'md',
  spacing: 'normal',
};

export const DEFAULT_RESUME_CONTENT: ResumeContent = {
  personalInfo: {
    fullName: '',
    fullNameEn: '',
    jobTitle: '',
    jobTitleEn: '',
    email: '',
    phone: '',
    location: '',
    locationEn: '',
    linkedin: '',
    website: '',
    photoUrl: '',
    nationality: '',
    nationalityEn: '',
    dateOfBirth: '',
    maritalStatus: '',
    maritalStatusEn: '',
    toggles: {
      showPhoto: false,
      showNationality: false,
      showDateOfBirth: false,
      showMaritalStatus: false,
    },
  },
  summary: '',
  summaryEn: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  courses: [],
  languages: [],
  sectionOrder: DEFAULT_SECTION_ORDER,
  hiddenSections: [],
};
