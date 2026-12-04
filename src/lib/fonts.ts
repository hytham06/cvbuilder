import type { ResumeFontFamily } from "@/types/resume";

export interface ResumeFontOption {
  id: ResumeFontFamily;
  labelAr: string;
  labelEn: string;
  cssFamily: string;
}

export const RESUME_FONT_OPTIONS: ResumeFontOption[] = [
  {
    id: "Cairo",
    labelAr: "Cairo (كايرو)",
    labelEn: "Cairo",
    cssFamily: '"Cairo", system-ui, sans-serif',
  },
  {
    id: "Tajawal",
    labelAr: "Tajawal (تجوال)",
    labelEn: "Tajawal",
    cssFamily: '"Tajawal", system-ui, sans-serif',
  },
  {
    id: "Noto Sans Arabic",
    labelAr: "Noto Sans Arabic (نوتو عربي)",
    labelEn: "Noto Sans Arabic",
    cssFamily: '"Noto Sans Arabic", "Cairo", system-ui, sans-serif',
  },
];

export function getResumeFontCss(font: ResumeFontFamily): string {
  const match = RESUME_FONT_OPTIONS.find((item) => item.id === font);
  return match ? match.cssFamily : RESUME_FONT_OPTIONS[0].cssFamily;
}
