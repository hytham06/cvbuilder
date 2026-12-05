export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  tip?: string;
}

export interface LocalizedBlogContent {
  category: string;
  title: string;
  description: string;
  keywords: string[];
  sections: BlogSection[];
}

export interface BlogPost {
  slug: string;
  publishedAt: string;
  updatedAt: string;
  readingTimeMinutes: number;
  ar: LocalizedBlogContent;
  en: LocalizedBlogContent;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "pass-ats-jordan-gulf",
    publishedAt: "2026-11-18",
    updatedAt: "2026-12-04",
    readingTimeMinutes: 6,
    ar: {
      category: "أنظمة التوظيف ATS",
      title: "كيف تتجاوز نظام ATS في شركات الأردن والخليج؟ دليل عملي لعام 2026",
      description:
        "تعرف على آلية عمل أنظمة فرز السير الذاتية ATS في شركات عمّان ودبي والرياض، والخطوات العملية لضمان وصول سيرتك الذاتية إلى مسؤول التوظيف.",
      keywords: [
        "تجاوز نظام ATS",
        "سيرة ذاتية متوافقة مع ATS",
        "التوظيف في الأردن والخليج",
        "قالب سيرة ذاتية ATS عربي",
      ],
      sections: [
        {
          heading: "ما هو نظام ATS ولماذا تعتمد عليه كبرى الشركات في الأردن والخليج؟",
          paragraphs: [
            "تستقبل الشركات الكبرى والبنوك وشركات التقنية في الأردن والإمارات والسعودية مئات الطلبات لكل وظيفة شاغرة. لذلك تعتمد أقسام الموارد البشرية على أنظمة تتبع المتقدمين (Applicant Tracking Systems - ATS) مثل Workday وTaleo وGreenhouse وBayt لفرز السير الذاتية آلياً قبل أن يراها أي موظف.",
            "يقوم النظام بقراءة النص داخل ملف الـ PDF وتحليله إلى حقول منظمة: بيانات التواصل، الملخص المهني، الخبرات، التعليم، والمهارات. إذا كان تصميم سيرتك الذاتية يعتمد على جداول معقدة أو مربعات نصية أو صور، فقد يفشل النظام في قراءة خبراتك ويستبعد طلبك تلقائياً.",
          ],
        },
        {
          heading: "القواعد الذهبية لهيكلة سيرة ذاتية مقروءة آلياً",
          paragraphs: [
            "لتضمن أعلى نسبة توافق مع أنظمة ATS مع الحفاظ على مظهر احترافي مقاس A4، التزم بالمعايير التقنية التالية:",
          ],
          bullets: [
            "استخدم نصوصاً حقيقية قابلة للتحديد والنسخ داخل ملف PDF، وتجنب تصدير السيرة كصورة من Canva أو Photoshop.",
            "اعتمد تخطيطاً خطياً نظيفاً (عمود واحد أو Flexbox/Grid دلالي) بدون جداول HTML أو أعمدة متداخلة تربك ترتيب القراءة.",
            "استخدم عناوين أقسام قياسية واضحة مثل: الملخص المهني، الخبرات العملية، التعليم، المهارات، الشهادات المهنية.",
            "اختر خطوطاً عربية واضحة ومضمنة داخل الملف مثل Cairo أو Tajawal أو Noto Sans Arabic لتجنب تقطع الحروف العربية عند الطباعة أو القراءة.",
          ],
          tip: "اختبار سريع: افتح ملف PDF الخاص بك وحاول نسخ النص ولصقه في مفكرة (Notepad). إذا ظهرت الحروف مقطعة أو معكوسة، فإن نظام ATS لن يقرأ سيرتك بشكل صحيح.",
        },
        {
          heading: "مطابقة الكلمات المفتاحية مع الوصف الوظيفي",
          paragraphs: [
            "يرتب نظام ATS المرشحين حسب نسبة تطابق المهارات والمسميات الوظيفية مع إعلان الوظيفة. اقرأ الوصف الوظيفي بدقة واستخرج 8 إلى 12 كلمة مفتاحية أساسية (مثل أسماء الأنظمة، لغات البرمجة، معايير المحاسبة، أو الشهادات المطلوبة) وادمجها بشكل طبيعي داخل الملخص ونقاط الخبرة وقسم المهارات.",
            "تجنب حشو الكلمات المفتاحية بشكل عشوائي؛ مسؤولو التوظيف يراجعون السيرة بعد اجتيازها للمرحلة الآلية، لذا يجب أن تكون كل مهارة مدعومة بمثال وإنجاز حقيقي.",
          ],
        },
      ],
    },
    en: {
      category: "ATS Optimization",
      title: "How to Pass ATS Resume Scanners in Jordan & the Gulf (2026 Guide)",
      description:
        "Learn how Applicant Tracking Systems screen resumes at top employers in Amman, Dubai, and Riyadh, and how to format your CV to reach recruiters.",
      keywords: [
        "pass ATS Jordan",
        "ATS resume scanner Gulf",
        "ATS-friendly CV format",
        "Arabic English ATS resume",
      ],
      sections: [
        {
          heading: "Why Top Employers in Jordan & the Gulf Rely on ATS",
          paragraphs: [
            "Banks, telecom operators, consulting firms, and fast-growing tech companies across Amman, Riyadh, Dubai, and Doha receive hundreds of applications per role. HR teams use Applicant Tracking Systems (ATS) such as Workday, Taleo, Greenhouse, and Lever to parse and rank resumes before a recruiter reviews them.",
            "An ATS extracts plain text from your PDF and maps it into structured fields: contact details, work history, education, and skills. Heavy graphic templates, layout tables, and image-based PDFs often break text extraction and cause qualified candidates to be filtered out automatically.",
          ],
        },
        {
          heading: "Technical Formatting Rules That Guarantee Clean Parsing",
          paragraphs: [
            "Follow these structural best practices to achieve high ATS readability while keeping a crisp A4 layout:",
          ],
          bullets: [
            "Export a real selectable-text PDF—never flatten your resume into images or text-inside-SVG graphics.",
            "Use a clean semantic layout without HTML tables, text boxes, or multi-layered sidebars that scramble reading order.",
            "Stick to standard section headings: Professional Summary, Work Experience, Education, Skills, Certifications, and Languages.",
            "Use clean, embedded fonts (Cairo, Tajawal, or Noto Sans Arabic for Arabic/bilingual resumes) so glyphs never break across devices.",
          ],
          tip: "Quick test: Copy all text from your exported PDF and paste it into a plain text editor. If the reading order or Arabic letters break, an ATS parser will struggle with it too.",
        },
        {
          heading: "Tailoring Keywords to Every Job Description",
          paragraphs: [
            "ATS platforms rank candidates based on keyword relevance and recency. Highlight 8–12 core terms from the job description—tools, frameworks, certifications, and domain skills—and weave them naturally into your summary, experience bullets, and skills section.",
            "Always back keywords with measurable outcomes so your resume impresses the human hiring manager immediately after passing automated screening.",
          ],
        },
      ],
    },
  },
  {
    slug: "bilingual-arabic-english-cv-format-2026",
    publishedAt: "2026-11-21",
    updatedAt: "2026-12-04",
    readingTimeMinutes: 5,
    ar: {
      category: "تنسيق السيرة الذاتية",
      title: "أفضل تنسيق سيرة ذاتية عربي إنجليزي احترافي لعام 2026",
      description:
        "متى تحتاج إلى سيرة ذاتية ثنائية اللغة في سوق العمل العربي؟ وكيف تنسق العناوين والتفاصيل بالعربية والإنجليزية بدون إفساد قراءة ATS.",
      keywords: [
        "سيرة ذاتية عربي إنجليزي",
        "قالب CV ثنائي اللغة",
        "تنسيق سيرة ذاتية 2026",
        "سيرة ذاتية RTL و LTR",
      ],
      sections: [
        {
          heading: "متى يكون القالب ثنائي اللغة هو الخيار الأفضل؟",
          paragraphs: [
            "في العديد من الشركات الحكومية وشبه الحكومية والبنوك والشركات العائلية الكبرى في الأردن والسعودية والإمارات، يقرأ السيرة الذاتية أكثر من طرف: مسؤول موارد بشرية يفضل العربية، ومدير تقني أو شريك دولي يفضل الإنجليزية.",
            "القالب ثنائي اللغة المنظم يمنحك أفضلية واضحة لأنه يعرض المسميات الوظيفية وعناوين الأقسام والملخص المهني باللغتين في مستند واحد نظيف بمقاس A4.",
          ],
        },
        {
          heading: "كيف تتجنب فوضى اتجاه النص (RTL / LTR)؟",
          paragraphs: [
            "أكبر خطأ يقع فيه الباحثون عن عمل عند كتابة سيرة ذاتية ثنائية اللغة في Microsoft Word هو انعكاس التواريخ والأرقام وعلامات الترقيم أو تداخل الجمل العربية مع المصطلحات الإنجليزية.",
          ],
          bullets: [
            "ضع العناوين المزدوجة بفواصل واضحة مثل: الخبرات العملية | Work Experience بدلاً من تقسيم الصفحة إلى عمودين متوازيين يربكان أنظمة ATS.",
            "احرص على عزل التواريخ وأرقام الهواتف والروابط باتجاه LTR صحيح حتى لا تظهر الأرقام مقلوبة داخل السطر العربي.",
            "اكتب الملخص المهني بفقرة عربية واضحة تليها فقرة إنجليزية موجزة ومكافئة لها في المعنى بدون ترجمة حرفية ركيكة.",
            "استخدم خطاً واحداً متناسقاً يدعم العربية واللاتينية معاً مثل Cairo أو Tajawal لضمان انسجام بصري احترافي.",
          ],
          tip: "إذا كانت الشركة متعددة الجنسيات وإعلان الوظيفة بالإنجليزية فقط، فاختر القالب الإنجليزي (LTR). أما إذا كان الإعلان بالعربية أو يطلب إتقان اللغتين، فالقالب ثنائي اللغة مثالي.",
        },
      ],
    },
    en: {
      category: "Resume Formatting",
      title: "Bilingual Arabic-English CV Format: Best Practices for 2026",
      description:
        "When should you submit a bilingual Arabic-English resume in Jordan or the Gulf, and how do you structure dual-language sections without breaking ATS parsing?",
      keywords: [
        "bilingual Arabic English CV",
        "Arabic English resume format 2026",
        "RTL LTR resume layout",
        "dual language CV Jordan Gulf",
      ],
      sections: [
        {
          heading: "When a Bilingual CV Gives You a Competitive Edge",
          paragraphs: [
            "Across banks, semi-government entities, regional conglomerates, and healthcare or legal organizations in Jordan, Saudi Arabia, and the UAE, hiring committees often include both Arabic-speaking HR reviewers and English-speaking technical leads.",
            "A well-structured bilingual A4 resume lets both audiences scan your qualifications immediately while ensuring your resume indexes for both Arabic and English ATS search queries.",
          ],
        },
        {
          heading: "How to Keep RTL & LTR Typography Clean and ATS-Safe",
          paragraphs: [
            "Most bilingual resumes created manually in Word break down because dates, phone numbers, and punctuation flip unexpectedly, or because side-by-side translation tables confuse ATS parsers.",
          ],
          bullets: [
            "Use linear paired headings such as 'الخبرات العملية | Work Experience' instead of two-column translation tables.",
            "Isolate phone numbers, email addresses, URLs, and date ranges with proper LTR bidi handling so dashes and digits never reverse.",
            "Write a concise Arabic summary followed directly by a natural English equivalent—avoid literal word-for-word machine translation.",
            "Choose a unified bilingual typeface such as Cairo or Tajawal so Arabic and Latin characters share balanced proportions.",
          ],
          tip: "Rule of thumb: Use English LTR for English-only tech or multinational postings, Arabic RTL for Arabic-only public sector roles, and Bilingual whenever dual-language proficiency is highlighted.",
        },
      ],
    },
  },
  {
    slug: "top-resume-keywords-engineers-accountants-graduates",
    publishedAt: "2026-11-24",
    updatedAt: "2026-12-04",
    readingTimeMinutes: 7,
    ar: {
      category: "الكلمات المفتاحية",
      title: "أهم الكلمات المفتاحية في السيرة الذاتية للمهندسين والمحاسبين وحديثي التخرج",
      description:
        "قائمة عملية بأقوى الكلمات المفتاحية التي تبحث عنها أنظمة ATS ومسؤولو التوظيف في الأردن والخليج لمجالات الهندسة والمحاسبة وحديثي التخرج.",
      keywords: [
        "كلمات مفتاحية للسيرة الذاتية",
        "سيرة ذاتية مهندس",
        "سيرة ذاتية محاسب",
        "سيرة ذاتية حديث تخرج",
      ],
      sections: [
        {
          heading: "1. الكلمات المفتاحية للمهندسين (البرمجيات، المدني، الكهرباء، الميكانيك)",
          paragraphs: [
            "تبحث شركات الهندسة والمقاولات والتقنية عن مصطلحات محددة تدل على الخبرة العملية بالأدوات والمعايير القياسية:",
          ],
          bullets: [
            "هندسة البرمجيات: TypeScript, React, Next.js, Node.js, REST APIs, PostgreSQL, Docker, CI/CD, Agile/Scrum, Cloud Architecture.",
            "الهندسة المدنية والمعمارية: AutoCAD, Revit (BIM), Primavera P6, BOQ, Site Supervision, Structural Design, Quality Control (QA/QC), FIDIC.",
            "الهندسة الكهربائية والميكانيكية: PLC, SCADA, HVAC, MEP, Preventive Maintenance, ISO 9001, Root Cause Analysis, Energy Efficiency.",
          ],
        },
        {
          heading: "2. الكلمات المفتاحية للمحاسبين والماليين",
          paragraphs: [
            "في البنوك وشركات التدقيق والمؤسسات التجارية في عمّان والرياض ودبي، تبرز الكلمات التالية في أعلى نتائج الفرز:",
          ],
          bullets: [
            "معايير التقارير المالية الدولية (IFRS)، التدقيق الداخلي والخارجي، التسويات البنكية، إعداد القوائم المالية.",
            "الضرائب وضريبة القيمة المضافة (VAT / Income Tax)، التخطيط المالي والتحليل (FP&A)، إدارة التدفقات النقدية.",
            "الأنظمة المحاسبية: SAP, Oracle ERP, QuickBooks, Odoo, Power BI, Advanced Excel.",
          ],
        },
        {
          heading: "3. الكلمات المفتاحية لحديثي التخرج (Fresh Graduates)",
          paragraphs: [
            "حتى بدون سنوات خبرة طويلة، يمكنك إبراز جاهزيتك للعمل عبر تضمين مشاريع التخرج، التدريب العملي (Internships)، الدورات المعتمدة، والمهارات القابلة للتطبيق:",
          ],
          bullets: [
            "مشروع التخرج (Capstone / Graduation Project)، التدريب الميداني (Internship)، العمل التطوعي، تحليل البيانات، حل المشكلات.",
            "أضف أسماء الأدوات الفعلية التي استخدمتها في الجامعة أو الدورات التدريبية بدلاً من الاكتفاء بعبارات عامة مثل «سريع التعلم».",
          ],
          tip: "استخدم المهارات داخل قسم «المهارات» مجمّعة في تصنيفات واضحة (مثل: المهارات التقنية، الأنظمة والبرامج، المهارات الإدارية) لتسهيل القراءة على ATS ومسؤول التوظيف.",
        },
      ],
    },
    en: {
      category: "Keywords & Skills",
      title: "Top Resume Keywords for Engineers, Accountants & Fresh Graduates",
      description:
        "High-impact ATS keywords recruiters actively search for across engineering, accounting, finance, and entry-level roles in Jordan and the Gulf.",
      keywords: [
        "resume keywords engineers",
        "accountant CV keywords",
        "fresh graduate resume keywords Jordan",
        "ATS skills list Gulf",
      ],
      sections: [
        {
          heading: "1. High-Impact Keywords for Engineers",
          paragraphs: [
            "Technical hiring managers and ATS filters prioritize concrete tools, standards, and delivery methodologies:",
          ],
          bullets: [
            "Software Engineering: TypeScript, React, Next.js, Node.js, PostgreSQL, REST APIs, Docker, CI/CD, System Design, Agile/Scrum.",
            "Civil & Architectural Engineering: AutoCAD, Revit (BIM), Primavera P6, BOQ, Site Supervision, QA/QC, Structural Analysis, FIDIC.",
            "Electrical & Mechanical Engineering: PLC, SCADA, HVAC, MEP Design, Preventive Maintenance, ISO 9001, Root Cause Analysis.",
          ],
        },
        {
          heading: "2. Essential Keywords for Accountants & Finance Professionals",
          paragraphs: [
            "Across audit firms, banks, and regional enterprises in Jordan, UAE, and KSA, recruiters filter heavily by regulatory standards and ERP proficiency:",
          ],
          bullets: [
            "IFRS, Financial Reporting, General Ledger, Bank Reconciliation, Accounts Payable/Receivable (AP/AR).",
            "VAT & Tax Compliance, Financial Planning & Analysis (FP&A), Budgeting & Forecasting, Internal Audit, Cash Flow Management.",
            "Tools: SAP FICO, Oracle ERP, Odoo, QuickBooks, Power BI, Advanced Excel.",
          ],
        },
        {
          heading: "3. Smart Keywords for Fresh Graduates",
          paragraphs: [
            "If you are entering the job market, lean on hands-on academic projects, internships, certifications, and specific tools rather than generic buzzwords:",
          ],
          bullets: [
            "Graduation Project, Field Training / Internship, Data Analysis, Technical Documentation, Cross-Functional Collaboration.",
            "Name the exact software, programming languages, or methodologies used in your university projects and training courses.",
          ],
          tip: "Group your skills by category (e.g., Technical Stack, ERP & Software, Core Competencies) so both ATS parsers and recruiters scan them in seconds.",
        },
      ],
    },
  },
  {
    slug: "common-cv-mistakes-automatic-rejection",
    publishedAt: "2026-11-27",
    updatedAt: "2026-12-04",
    readingTimeMinutes: 5,
    ar: {
      category: "نصائح التوظيف",
      title: "أخطاء شائعة في السيرة الذاتية تسبب رفض طلبك تلقائياً",
      description:
        "تجنب أشهر 7 أخطاء تقنية ومحتوى في السيرة الذاتية تؤدي إلى استبعاد طلبك في أنظمة الفرز الآلي أو خلال الثواني الأولى من مراجعة الموارد البشرية.",
      keywords: [
        "أخطاء السيرة الذاتية",
        "سبب رفض السيرة الذاتية",
        "تحسين السيرة الذاتية",
        "نصائح CV الأردن",
      ],
      sections: [
        {
          heading: "أخطاء تقنية تُفشل الفرز الآلي (ATS)",
          paragraphs: [
            "كثير من الكفاءات الممتازة لا تحصل على مقابلات ليس بسبب ضعف الخبرة، بل بسبب أخطاء تقنية بسيطة في ملف السيرة الذاتية:",
          ],
          bullets: [
            "استخدام قوالب مليئة بالأيقونات والرسوم البيانية وأشرطة النسب المئوية للمهارات (مثل 80% Excel) التي لا يفهمها نظام ATS.",
            "وضع بيانات التواصل داخل ترويسة (Header) أو تذييل الصفحة في Word، حيث تتجاهل بعض أنظمة الفرز محتوى الـ Header.",
            "تسمية الملف باسم عشوائي مثل CV_final_22.pdf بدلاً من اسم واضح مثل Ahmad-AlOmari-Software-Engineer-CV.pdf.",
          ],
        },
        {
          heading: "أخطاء المحتوى التي تُضعف انطباع مسؤول التوظيف",
          paragraphs: [
            "بعد اجتياز الفرز الآلي، يقضي مسؤول التوظيف ما بين 6 إلى 10 ثوانٍ في المسح الأولي لسيرتك الذاتية. تجنب هذه الأخطاء الشائعة:",
          ],
          bullets: [
            "سرد المهام الوظيفية الروتينية («مسؤول عن متابعة العملاء») بدلاً من الإنجازات المدعومة بالأرقام («رفعت نسبة رضا العملاء بنسبة 22% خلال 6 أشهر»).",
            "إرسال نفس النسخة العامة لكل وظيفة بدون تخصيص المسمى الوظيفي والملخص المهني.",
            "الأخطاء الإملائية وتفاوت تنسيق التواريخ والخطوط بين الأقسام.",
            "إدراج معلومات شخصية غير مطلوبة عند التقديم لشركات دولية، أو نسيان الحقول الإقليمية المطلوبة عند التقديم لوظائف خليجية محددة.",
          ],
          tip: "احتفظ بنسخ متعددة مخصصة داخل لوحة السير الذاتية (نسخة عربية، نسخة إنجليزية، ونسخة لكل مسار وظيفي) لتقديم النسخة الأنسب في ثوانٍ.",
        },
      ],
    },
    en: {
      category: "Career Advice",
      title: "Common CV Mistakes That Get Your Application Rejected Automatically",
      description:
        "Avoid the 7 most common technical and content mistakes that cause ATS filters and busy recruiters to reject otherwise qualified candidates.",
      keywords: [
        "CV mistakes automatic rejection",
        "why resume gets rejected ATS",
        "improve CV Jordan Gulf",
        "resume errors to avoid",
      ],
      sections: [
        {
          heading: "Technical Errors That Trigger Automatic ATS Rejection",
          paragraphs: [
            "Strong candidates often miss out on interviews not because of weak experience, but because of avoidable formatting errors:",
          ],
          bullets: [
            "Using infographic templates with skill progress bars (e.g., 4/5 stars for Python) that ATS parsers cannot interpret.",
            "Placing email and phone details inside Word document headers/footers that many legacy scanners skip.",
            "Uploading unsearchable image PDFs or generic filenames like Resume_Final_v3.pdf instead of FirstName-LastName-Role-CV.pdf.",
          ],
        },
        {
          heading: "Content Mistakes That Lose Recruiter Interest in 10 Seconds",
          paragraphs: [
            "Once your CV clears ATS screening, a recruiter spends under 10 seconds on the first scan. Watch out for these red flags:",
          ],
          bullets: [
            "Listing passive duties ('Responsible for handling customer tickets') instead of measurable achievements ('Resolved 45+ daily tickets with a 96% CSAT score').",
            "Submitting one generic CV to every job without tailoring your headline and summary.",
            "Inconsistent date formats, typos, or walls of text without concise bullet points.",
            "Including unnecessary personal details for international applications—or omitting optional regional details when a Gulf employer explicitly requests them.",
          ],
          tip: "Duplicate your base resume for each target role so you can tailor keywords and regional field toggles cleanly without overwriting your master copy.",
        },
      ],
    },
  },
  {
    slug: "write-professional-summary-with-ai",
    publishedAt: "2026-11-30",
    updatedAt: "2026-12-04",
    readingTimeMinutes: 5,
    ar: {
      category: "الذكاء الاصطناعي في التوظيف",
      title: "كيف تكتب ملخصاً مهنياً قوياً باستخدام الذكاء الاصطناعي (أمثلة عملية)",
      description:
        "تعلم صياغة ملخص مهني احترافي يجذب مسؤولي التوظيف خلال ثوانٍ باستخدام الذكاء الاصطناعي من Google Gemini دون أن يبدو نصاً آلياً مكرراً.",
      keywords: [
        "كتابة ملخص مهني",
        "تحسين السيرة الذاتية بالذكاء الاصطناعي",
        "أمثلة ملخص مهني عربي",
        "Google Gemini CV",
      ],
      sections: [
        {
          heading: "معادلة الملخص المهني الناجح في 3 إلى 4 أسطر",
          paragraphs: [
            "الملخص المهني هو أول فقرة يقرأها مسؤول التوظيف بعد اسمك ومسمّاك الوظيفي. بدلاً من الجمل الإنشائية المكررة («أبحث عن فرصة عمل لتطوير مهاراتي»)، استخدم هذه المعادلة العملية:",
          ],
          bullets: [
            "الجملة الأولى: مسماك الوظيفي + عدد سنوات الخبرة + مجال تخصصك الأساسي.",
            "الجملة الثانية: أبرز 2-3 مهارات أو تقنيات تتقنها وتطابق الوظيفة المستهدفة.",
            "الجملة الثالثة: إنجاز ملموس بالأرقام يثبت القيمة التي تضيفها للشركة.",
          ],
        },
        {
          heading: "كيف تستخدم الذكاء الاصطناعي بذكاء دون فقدان مصداقيتك؟",
          paragraphs: [
            "يساعدك محرك التحسين بالذكاء الاصطناعي في CVBuilder على تحويل مسودة بسيطة إلى صياغة احترافية موجزة ومتوافقة مع ATS باللغتين العربية والإنجليزية. لكن القاعدة الذهبية هي مراجعة الاقتراح دائماً وتعديل الأرقام لتعكس خبرتك الحقيقية بدقة.",
          ],
          bullets: [
            "قبل التحسين: «مهندس برمجيات عندي خبرة سنتين في تطوير المواقع وعملت على عدة مشاريع».",
            "بعد التحسين بالذكاء الاصطناعي: «مهندس برمجيات Full-Stack بخبرة تتجاوز سنتين في بناء تطبيقات الويب عالية الأداء باستخدام React وNext.js وPostgreSQL، مع سجل حافل في تحسين سرعة التحميل بنسبة 35% وتقليص أخطاء الإنتاج عبر اختبارات آلية متكاملة».",
          ],
          tip: "استخدم ميزة «اعتماد / تعديل / رفض» بعد كل اقتراح ذكي لتضبط النبرة والأرقام بما يناسب مسارك المهني الحقيقي.",
        },
      ],
    },
    en: {
      category: "AI Resume Writing",
      title: "How to Write a Strong Professional Summary with AI (With Examples)",
      description:
        "Use a proven 3-sentence formula and Google Gemini AI to craft a crisp, achievement-driven professional summary without sounding generic or robotic.",
      keywords: [
        "write professional summary with AI",
        "resume summary examples",
        "Gemini AI resume enhancer",
        "ATS professional summary",
      ],
      sections: [
        {
          heading: "The 3-Sentence Formula Recruiters Love",
          paragraphs: [
            "Your professional summary sits at the very top of page one. Replace outdated objective statements ('Looking for a challenging role to grow my skills') with a tight, evidence-backed pitch:",
          ],
          bullets: [
            "Sentence 1: Your target title, years of experience, and core industry focus.",
            "Sentence 2: Your top 2–3 technical or domain strengths aligned with the role.",
            "Sentence 3: A concrete, quantified achievement demonstrating business impact.",
          ],
        },
        {
          heading: "Using AI Effectively Without Sounding Generic",
          paragraphs: [
            "CVBuilder's built-in Gemini AI enhancer rewrites rough drafts into crisp, action-oriented Arabic or English statements. Always review the suggestion and replace any placeholder metrics with your real numbers.",
          ],
          bullets: [
            "Before AI: 'Software developer with 2 years of experience building web apps and working on team projects.'",
            "After AI: 'Full-Stack Software Engineer with 2+ years of experience delivering high-performance web applications in React, Next.js, and PostgreSQL, improving page load speeds by 35% and reducing production defects through automated testing.'",
          ],
          tip: "Use the inline Accept, Edit, or Reject card on both your summary and work bullets so your authentic voice and exact metrics stay front and center.",
        },
      ],
    },
  },
  {
    slug: "one-page-vs-two-page-cv-gulf-jordan",
    publishedAt: "2026-12-02",
    updatedAt: "2026-12-04",
    readingTimeMinutes: 5,
    ar: {
      category: "سوق العمل الخليجي والأردني",
      title: "سيرة ذاتية من صفحة أم صفحتين؟ ماذا يفضل مسؤولو التوظيف في الخليج والأردن",
      description:
        "متى تكتفي بصفحة A4 واحدة ومتى تكون الصفحتان خياراً أفضل عند التقديم للوظائف في الإمارات والسعودية وقطر والأردن؟",
      keywords: [
        "سيرة ذاتية صفحة واحدة أم صفحتين",
        "طول السيرة الذاتية المثالي",
        "سيرة ذاتية الإمارات والسعودية",
        "سيرة ذاتية الأردن",
      ],
      sections: [
        {
          heading: "متى تكون الصفحة الواحدة هي الخيار المثالي؟",
          paragraphs: [
            "إذا كنت حديث تخرج أو لديك خبرة عملية أقل من 5 سنوات، فإن سيرة ذاتية مركزة من صفحة A4 واحدة تُعد المعيار الذهبي في شركات التقنية والشركات الناشئة والبنوك في عمّان ودبي والرياض.",
            "الصفحة الواحدة تُجبرك على إبراز أقوى إنجازاتك فقط دون حشو، وتسمح لمسؤول التوظيف بتقييم ملفك بنظرة واحدة.",
          ],
        },
        {
          heading: "متى يفضل مسؤولو التوظيف في الخليج والأردن صفحتين؟",
          paragraphs: [
            "عندما تمتلك أكثر من 5 إلى 7 سنوات من الخبرة، أو تقود مشاريع هندسية أو إدارية متعددة أو تملك قائمة غنية من الشهادات المهنية (مثل PMP أو CPA أو AWS)، فإن ضغط كل ذلك في صفحة واحدة بخط صغير جداً يضر بقابلية القراءة.",
          ],
          bullets: [
            "اجعل الصفحة الأولى تحتوي على الملخص المهني، آخر وأهم وظيفتين، والمهارات الأساسية.",
            "تأكد من عدم انقسام تفاصيل وظيفة واحدة بشكل مزعج بين نهاية الصفحة الأولى وبداية الصفحة الثانية (استخدم خاصية حماية فواصل الصفحات عند التصدير).",
            "تجنب ترك الصفحة الثانية شبه فارغة (سطران أو ثلاثة فقط)؛ عدّل تباعد الأقسام أو حجم الخط لتكون الصفحات متوازنة بصرياً.",
          ],
          tip: "في محرر CVBuilder يمكنك التبديل الفوري بين التباعد «مضغوط» و«متوازن» و«واسع» مع معاينة A4 حية لضبط طول سيرتك بدقة على صفحة أو صفحتين متكاملتين.",
        },
      ],
    },
    en: {
      category: "Regional Hiring Insights",
      title: "One-Page vs Two-Page CV: What Recruiters in UAE, Saudi Arabia & Jordan Prefer",
      description:
        "Deciding between a 1-page and 2-page A4 resume when applying to employers across Dubai, Riyadh, Doha, and Amman.",
      keywords: [
        "one page vs two page CV",
        "ideal CV length UAE Saudi Jordan",
        "Gulf recruiter resume tips",
        "A4 resume length",
      ],
      sections: [
        {
          heading: "When a One-Page CV Wins",
          paragraphs: [
            "For fresh graduates, career switchers, and professionals with under 5 years of experience, a sharp one-page A4 resume is the clear favorite across startups, tech firms, and graduate programs in Jordan and the Gulf.",
            "A single page forces prioritization—highlighting your strongest measurable impact without filler.",
          ],
        },
        {
          heading: "When a Two-Page CV Is Better in Jordan & the Gulf",
          paragraphs: [
            "If you have 5+ years of relevant experience, multiple major engineering or consulting projects, or industry certifications (PMP, CFA, CPA, AWS), cramming everything into tiny 8pt text hurts readability far more than using a clean second page.",
          ],
          bullets: [
            "Front-load page one with your summary, core skills, and most recent high-impact roles.",
            "Prevent awkward mid-entry page splits by using print-safe page-break rules (`break-inside: avoid`).",
            "Avoid a trailing 3-line overflow onto page two—tune font size and section spacing so your final page feels balanced.",
          ],
          tip: "CVBuilder's live A4 preview lets you toggle Compact, Normal, and Relaxed spacing instantaneously so you can fit cleanly onto 1 or 2 full pages.",
        },
      ],
    },
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
