import type { AppLocale } from "@/i18n/routing";

export const DEFAULT_SITE_URL = "https://buildercv-ats.netlify.app";

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!configured) return DEFAULT_SITE_URL;
  return configured.replace(/\/+$/, "");
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export const LANDING_FAQS: Record<AppLocale, FaqEntry[]> = {
  ar: [
    {
      question: "هل السيرة الذاتية التي أنشئها عبر CVBuilder متوافقة فعلاً مع أنظمة ATS؟",
      answer:
        "نعم، جميع قوالب CVBuilder مبنية بهيكلة HTML دلالية نظيفة بدون جداول معقدة أو نصوص داخل صور، وتُصدَّر كملف PDF بنصوص حقيقية قابلة للتحديد والنسخ والفهرسة في أنظمة التوظيف الآلي ATS.",
    },
    {
      question: "هل يدعم CVBuilder اللغة العربية RTL واللغة الإنجليزية معاً؟",
      answer:
        "نعم، يوفر CVBuilder ثلاثة قوالب احترافية: قالب عربي RTL متكامل بخطوط محلية (Cairo وTajawal وNoto Sans Arabic)، وقالب إنجليزي LTR، وقالب ثنائي اللغة (عربي + إنجليزي).",
    },
    {
      question: "كيف أستفيد من ميزة التحسين بالذكاء الاصطناعي Google Gemini؟",
      answer:
        "بضغطة زر بجانب الملخص المهني أو أي نقطة في الخبرات والمشاريع، يعيد Gemini صياغة الجملة بأسلوب احترافي يبرز الإنجازات والأرقام بالعربية أو الإنجليزية مع خيار الاعتماد أو التعديل أو الرفض.",
    },
    {
      question: "ما هي الأسعار وطريقة الدفع في الأردن؟",
      answer:
        "تحصل على تحميل PDF واحد مجاني فور التسجيل (بعلامة مائية خفيفة). لإزالة العلامة المائية، يمكنك شراء بطاقة سيرة واحدة بـ 2 دينار أردني دفعة واحدة، أو الاشتراك الشهري غير المحدود بـ 5 دنانير أردنية عبر CliQ.",
    },
    {
      question: "هل يمكنني إضافة الصورة الشخصية أو الجنسية وتاريخ الميلاد لسوق الأردن والخليج؟",
      answer:
        "نعم، جميع الحقول الإقليمية (الصورة الشخصية، الجنسية، تاريخ الميلاد، الحالة الاجتماعية) اختيارية ويمكن تفعيلها أو إخفاؤها بشكل فردي حسب متطلبات كل وظيفة.",
    },
  ],
  en: [
    {
      question: "Are resumes built with CVBuilder truly ATS-friendly?",
      answer:
        "Yes. Every CVBuilder template uses clean semantic HTML/CSS without layout tables or text trapped in images, exporting as a selectable-text A4 PDF that parses accurately in Applicant Tracking Systems (ATS).",
    },
    {
      question: "Does CVBuilder support Arabic RTL, English LTR, and Bilingual resumes?",
      answer:
        "Yes. CVBuilder includes three dedicated A4 templates: Arabic Professional (RTL) with embedded Cairo, Tajawal, and Noto Sans Arabic fonts, English Standard (LTR), and Bilingual (Arabic + English).",
    },
    {
      question: "How does the Google Gemini AI content enhancer work?",
      answer:
        "Click 'Improve with AI' next to your Professional Summary or any Experience/Project bullet to rewrite weak duties into measurable, achievement-oriented statements in Arabic or English, with inline Accept, Edit, or Reject controls.",
    },
    {
      question: "What are the pricing plans and how do I pay in Jordan?",
      answer:
        "Every new account includes 1 free PDF download with a subtle watermark. Upgrade via Jordan CliQ for either a Single CV Download (2 JOD one-time, watermark-free) or Monthly Unlimited Pro (5 JOD/month with unlimited clean PDFs and 100 daily AI requests).",
    },
    {
      question: "Can I include optional fields requested by Jordan & Gulf employers?",
      answer:
        "Yes. Profile photo, nationality, date of birth, and marital status are individually toggleable so you can tailor each resume for local or international employers.",
    },
  ],
};
