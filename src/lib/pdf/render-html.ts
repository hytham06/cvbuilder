import { getResumeFontCss } from "@/lib/fonts";
import { getEmbeddedFontFacesCss } from "@/lib/pdf/fonts";
import { getTemplateLabels } from "@/lib/resume/template-labels";
import { isSafePublicHttpsUrl } from "@/lib/validation";
import type {
  ResumeContent,
  ResumeSectionKey,
  ResumeStyle,
  ResumeTemplateId,
} from "@/types/resume";

interface RenderResumeHtmlInput {
  template: ResumeTemplateId;
  content: ResumeContent;
  style: ResumeStyle;
  showWatermark: boolean;
}

const FONT_SCALE_MAP: Record<
  ResumeStyle["fontSize"],
  {
    base: string;
    name: string;
    role: string;
    sectionTitle: string;
    itemTitle: string;
    meta: string;
  }
> = {
  sm: {
    base: "9.2pt",
    name: "17pt",
    role: "10.5pt",
    sectionTitle: "10.5pt",
    itemTitle: "9.8pt",
    meta: "8.5pt",
  },
  md: {
    base: "10pt",
    name: "19pt",
    role: "11.5pt",
    sectionTitle: "11.5pt",
    itemTitle: "10.5pt",
    meta: "9pt",
  },
  lg: {
    base: "10.8pt",
    name: "21pt",
    role: "12.5pt",
    sectionTitle: "12.5pt",
    itemTitle: "11.2pt",
    meta: "9.6pt",
  },
};

const SPACING_MAP: Record<
  ResumeStyle["spacing"],
  { sectionGap: string; itemGap: string }
> = {
  compact: { sectionGap: "10px", itemGap: "7px" },
  normal: { sectionGap: "14px", itemGap: "10px" },
  relaxed: { sectionGap: "18px", itemGap: "13px" },
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizePhotoUrl(value?: string): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return "";
  if (isSafePublicHttpsUrl(trimmed)) {
    return trimmed;
  }
  return "";
}

function joinDual(primary?: string, secondary?: string, isBilingual?: boolean) {
  const p = primary?.trim() ?? "";
  const s = secondary?.trim() ?? "";
  if (!isBilingual) return p || s;
  if (p && s && p !== s) return `${p} | ${s}`;
  return p || s;
}

export async function renderResumeHtml({
  template,
  content,
  style,
  showWatermark,
}: RenderResumeHtmlInput): Promise<string> {
  const labels = getTemplateLabels(template);
  const isBilingual = template === "bilingual";
  const fontScale = FONT_SCALE_MAP[style.fontSize] ?? FONT_SCALE_MAP.md;
  const spacing = SPACING_MAP[style.spacing] ?? SPACING_MAP.normal;
  const accent = /^#[0-9a-fA-F]{3,8}$/.test(style.accentColor)
    ? style.accentColor
    : "#1e3a5f";
  const fontFamilyCss = getResumeFontCss(style.fontFamily);
  const fontFacesCss = await getEmbeddedFontFacesCss(style.fontFamily);

  const { personalInfo } = content;
  const hiddenSet = new Set<ResumeSectionKey>(content.hiddenSections);

  const displayName =
    joinDual(personalInfo.fullName, personalInfo.fullNameEn, isBilingual) ||
    (template === "english-ltr" ? "Your Full Name" : "الاسم الكامل");

  const displayRole = joinDual(
    personalInfo.jobTitle,
    personalInfo.jobTitleEn,
    isBilingual
  );

  const displayLocation = joinDual(
    personalInfo.location,
    personalInfo.locationEn,
    isBilingual
  );

  const contactItems: string[] = [];
  if (personalInfo.email?.trim()) contactItems.push(personalInfo.email.trim());
  if (personalInfo.phone?.trim()) contactItems.push(personalInfo.phone.trim());
  if (displayLocation) contactItems.push(displayLocation);
  if (personalInfo.linkedin?.trim())
    contactItems.push(personalInfo.linkedin.trim());
  if (personalInfo.website?.trim())
    contactItems.push(personalInfo.website.trim());

  const regionalItems: string[] = [];
  if (personalInfo.toggles.showNationality) {
    const val = joinDual(
      personalInfo.nationality,
      personalInfo.nationalityEn,
      isBilingual
    );
    if (val) regionalItems.push(`${labels.nationality} ${val}`);
  }
  if (personalInfo.toggles.showDateOfBirth && personalInfo.dateOfBirth?.trim()) {
    regionalItems.push(
      `${labels.dateOfBirth} ${personalInfo.dateOfBirth.trim()}`
    );
  }
  if (personalInfo.toggles.showMaritalStatus) {
    const val = joinDual(
      personalInfo.maritalStatus,
      personalInfo.maritalStatusEn,
      isBilingual
    );
    if (val) regionalItems.push(`${labels.maritalStatus} ${val}`);
  }

  const safePhotoUrl = personalInfo.toggles.showPhoto
    ? sanitizePhotoUrl(personalInfo.photoUrl)
    : "";

  function renderSectionHtml(sectionKey: ResumeSectionKey): string {
    if (hiddenSet.has(sectionKey)) return "";

    switch (sectionKey) {
      case "summary": {
        const hasAr = Boolean(content.summary?.trim());
        const hasEn = isBilingual && Boolean(content.summaryEn?.trim());
        if (!hasAr && !hasEn) return "";

        return `
          <section class="cv-section">
            <h2 class="cv-section-title">${escapeHtml(labels.sections.summary)}</h2>
            ${
              hasAr
                ? `<p class="cv-summary-text">${escapeHtml(content.summary)}</p>`
                : ""
            }
            ${
              hasEn
                ? `<p class="cv-summary-text cv-summary-en" dir="ltr">${escapeHtml(
                    content.summaryEn ?? ""
                  )}</p>`
                : ""
            }
          </section>
        `;
      }

      case "experience": {
        if (!content.experience.length) return "";
        const itemsHtml = content.experience
          .map((item) => {
            const title = joinDual(
              item.jobTitle,
              item.jobTitleEn,
              isBilingual
            );
            const company = joinDual(
              item.company,
              item.companyEn,
              isBilingual
            );
            const dateRange = [
              item.startDate,
              item.isCurrent ? labels.present : item.endDate,
            ]
              .filter(Boolean)
              .join(" – ");
            const metaLine = [item.location, dateRange]
              .filter(Boolean)
              .join(" | ");
            const bullets = item.bullets.filter((b) => b.trim());

            return `
              <div class="cv-entry">
                <div class="cv-entry-header">
                  <h3 class="cv-entry-title">${escapeHtml(title)}${
                    company ? ` — ${escapeHtml(company)}` : ""
                  }</h3>
                  ${
                    metaLine
                      ? `<span class="cv-entry-meta">${escapeHtml(metaLine)}</span>`
                      : ""
                  }
                </div>
                ${
                  bullets.length
                    ? `<ul class="cv-bullets">${bullets
                        .map((b) => `<li>${escapeHtml(b)}</li>`)
                        .join("")}</ul>`
                    : ""
                }
              </div>
            `;
          })
          .join("");

        return `
          <section class="cv-section">
            <h2 class="cv-section-title">${escapeHtml(labels.sections.experience)}</h2>
            <div class="cv-entries">${itemsHtml}</div>
          </section>
        `;
      }

      case "education": {
        if (!content.education.length) return "";
        const itemsHtml = content.education
          .map((item) => {
            const degree = joinDual(item.degree, item.degreeEn, isBilingual);
            const institution = joinDual(
              item.institution,
              item.institutionEn,
              isBilingual
            );
            const dateRange = [item.startDate, item.endDate]
              .filter(Boolean)
              .join(" – ");
            const subLine = [
              institution,
              item.location,
              item.gpa ? `${labels.gpa} ${item.gpa}` : "",
            ]
              .filter(Boolean)
              .join(" | ");

            return `
              <div class="cv-entry">
                <div class="cv-entry-header">
                  <h3 class="cv-entry-title">${escapeHtml(degree)}</h3>
                  ${
                    dateRange
                      ? `<span class="cv-entry-meta">${escapeHtml(dateRange)}</span>`
                      : ""
                  }
                </div>
                ${
                  subLine
                    ? `<div class="cv-subline">${escapeHtml(subLine)}</div>`
                    : ""
                }
                ${
                  item.details?.trim()
                    ? `<p class="cv-details">${escapeHtml(item.details)}</p>`
                    : ""
                }
              </div>
            `;
          })
          .join("");

        return `
          <section class="cv-section">
            <h2 class="cv-section-title">${escapeHtml(labels.sections.education)}</h2>
            <div class="cv-entries">${itemsHtml}</div>
          </section>
        `;
      }

      case "skills": {
        const populated = content.skills.filter(
          (g) => g.category.trim() || g.items.some((s) => s.trim())
        );
        if (!populated.length) return "";

        const rowsHtml = populated
          .map((group) => {
            const category = joinDual(
              group.category,
              group.categoryEn,
              isBilingual
            );
            const skillsText = group.items
              .map((s) => s.trim())
              .filter(Boolean)
              .join(" • ");

            return `
              <div class="cv-skill-row cv-entry">
                ${
                  category
                    ? `<strong>${escapeHtml(category)}: </strong>`
                    : ""
                }
                <span>${escapeHtml(skillsText)}</span>
              </div>
            `;
          })
          .join("");

        return `
          <section class="cv-section">
            <h2 class="cv-section-title">${escapeHtml(labels.sections.skills)}</h2>
            <div class="cv-skills-list">${rowsHtml}</div>
          </section>
        `;
      }

      case "projects": {
        if (!content.projects.length) return "";
        const itemsHtml = content.projects
          .map((proj) => {
            const name = joinDual(proj.name, proj.nameEn, isBilingual);
            const dateRange = [proj.startDate, proj.endDate]
              .filter(Boolean)
              .join(" – ");
            const metaLine = [proj.url, dateRange].filter(Boolean).join(" | ");
            const bullets = proj.bullets.filter((b) => b.trim());

            return `
              <div class="cv-entry">
                <div class="cv-entry-header">
                  <h3 class="cv-entry-title">${escapeHtml(name)}${
                    proj.role ? ` — ${escapeHtml(proj.role)}` : ""
                  }</h3>
                  ${
                    metaLine
                      ? `<span class="cv-entry-meta">${escapeHtml(metaLine)}</span>`
                      : ""
                  }
                </div>
                ${
                  bullets.length
                    ? `<ul class="cv-bullets">${bullets
                        .map((b) => `<li>${escapeHtml(b)}</li>`)
                        .join("")}</ul>`
                    : ""
                }
              </div>
            `;
          })
          .join("");

        return `
          <section class="cv-section">
            <h2 class="cv-section-title">${escapeHtml(labels.sections.projects)}</h2>
            <div class="cv-entries">${itemsHtml}</div>
          </section>
        `;
      }

      case "certifications": {
        if (!content.certifications.length) return "";
        const itemsHtml = content.certifications
          .map((cert) => {
            const meta = [cert.date, cert.credentialUrl]
              .filter(Boolean)
              .join(" | ");
            return `
              <div class="cv-inline-row cv-entry">
                <div>
                  <strong>${escapeHtml(cert.name)}</strong>${
                    cert.issuer
                      ? `<span class="cv-muted"> — ${escapeHtml(cert.issuer)}</span>`
                      : ""
                  }
                </div>
                ${
                  meta
                    ? `<span class="cv-entry-meta">${escapeHtml(meta)}</span>`
                    : ""
                }
              </div>
            `;
          })
          .join("");

        return `
          <section class="cv-section">
            <h2 class="cv-section-title">${escapeHtml(labels.sections.certifications)}</h2>
            <div class="cv-compact-list">${itemsHtml}</div>
          </section>
        `;
      }

      case "courses": {
        if (!content.courses.length) return "";
        const itemsHtml = content.courses
          .map((course) => {
            const meta = [
              course.hours ? `${course.hours} ${labels.hours}` : "",
              course.date,
            ]
              .filter(Boolean)
              .join(" | ");
            return `
              <div class="cv-inline-row cv-entry">
                <div>
                  <strong>${escapeHtml(course.name)}</strong>${
                    course.provider
                      ? `<span class="cv-muted"> — ${escapeHtml(course.provider)}</span>`
                      : ""
                  }
                </div>
                ${
                  meta
                    ? `<span class="cv-entry-meta">${escapeHtml(meta)}</span>`
                    : ""
                }
              </div>
            `;
          })
          .join("");

        return `
          <section class="cv-section">
            <h2 class="cv-section-title">${escapeHtml(labels.sections.courses)}</h2>
            <div class="cv-compact-list">${itemsHtml}</div>
          </section>
        `;
      }

      case "languages": {
        if (!content.languages.length) return "";
        const itemsHtml = content.languages
          .map((lang) => {
            const name = joinDual(lang.name, lang.nameEn, isBilingual);
            return `
              <div class="cv-entry">
                <strong>${escapeHtml(name)}:</strong>
                <span class="cv-muted"> ${escapeHtml(
                  labels.proficiency[lang.proficiency]
                )}</span>
              </div>
            `;
          })
          .join("");

        return `
          <section class="cv-section">
            <h2 class="cv-section-title">${escapeHtml(labels.sections.languages)}</h2>
            <div class="cv-languages-row">${itemsHtml}</div>
          </section>
        `;
      }
    }
  }

  const sectionsHtml = content.sectionOrder
    .map((key) => renderSectionHtml(key))
    .join("");

  const watermarkHtml = showWatermark
    ? `
      <div class="cv-watermark-diagonal" aria-hidden="true">CVBuilder Free Preview</div>
      <div class="cv-watermark-footer" aria-hidden="true">Created with CVBuilder — cvbuilder.jo</div>
    `
    : "";

  const langAttr = template === "english-ltr" ? "en" : "ar";

  return `<!DOCTYPE html>
<html lang="${langAttr}" dir="${labels.dir}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(displayName)}</title>
  <style>
    ${fontFacesCss}

    @page {
      size: A4;
      margin: 12mm 14mm ${showWatermark ? "15mm" : "12mm"} 14mm;
    }

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #0f172a;
      font-family: ${fontFamilyCss};
      font-size: ${fontScale.base};
      font-feature-settings: "kern" 1, "liga" 1;
      -webkit-font-smoothing: antialiased;
    }

    .cv-page {
      width: 100%;
      color: #0f172a;
    }

    .cv-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 14px;
      border-bottom: 2px solid ${accent};
      padding-bottom: 10px;
    }

    .cv-header-main {
      flex: 1;
      min-width: 0;
    }

    .cv-name {
      margin: 0;
      font-size: ${fontScale.name};
      font-weight: 800;
      color: ${accent};
      line-height: 1.2;
    }

    .cv-role {
      margin: 3px 0 0 0;
      font-size: ${fontScale.role};
      font-weight: 600;
      color: #334155;
    }

    .cv-contact-row {
      margin-top: 7px;
      display: flex;
      flex-wrap: wrap;
      gap: 4px 10px;
      font-size: ${fontScale.meta};
      color: #334155;
    }

    .cv-contact-item {
      unicode-bidi: plaintext;
    }

    .cv-regional-row {
      margin-top: 4px;
      display: flex;
      flex-wrap: wrap;
      gap: 4px 12px;
      font-size: ${fontScale.meta};
      color: #475569;
    }

    .cv-photo {
      width: 24mm;
      height: 24mm;
      object-fit: cover;
      border-radius: 6px;
      border: 1.5px solid ${accent};
      flex-shrink: 0;
    }

    .cv-section {
      margin-top: ${spacing.sectionGap};
    }

    .cv-section-title {
      margin: 0 0 6px 0;
      padding-bottom: 3px;
      font-size: ${fontScale.sectionTitle};
      font-weight: 700;
      color: ${accent};
      border-bottom: 1.5px solid ${accent};
      ${template === "english-ltr" ? "letter-spacing: 0.02em;" : ""}
      break-after: avoid;
      page-break-after: avoid;
    }

    .cv-summary-text {
      margin: 0;
      line-height: 1.55;
      color: #1e293b;
      white-space: pre-line;
    }

    .cv-summary-en {
      margin-top: 5px;
      line-height: 1.5;
      color: #334155;
      text-align: left;
    }

    .cv-entries {
      display: flex;
      flex-direction: column;
      gap: ${spacing.itemGap};
    }

    .cv-entry {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .cv-entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      flex-wrap: wrap;
    }

    .cv-entry-title {
      margin: 0;
      font-size: ${fontScale.itemTitle};
      font-weight: 700;
      color: #0f172a;
    }

    .cv-entry-meta {
      font-size: ${fontScale.meta};
      color: #475569;
      font-weight: 500;
      unicode-bidi: plaintext;
    }

    .cv-bullets {
      margin: 4px 0 0 0;
      padding-inline-start: 18px;
      line-height: 1.5;
      color: #1e293b;
    }

    .cv-bullets li {
      margin-bottom: 2px;
    }

    .cv-subline {
      font-size: ${fontScale.meta};
      color: #334155;
      margin-top: 2px;
    }

    .cv-details {
      margin: 3px 0 0 0;
      font-size: ${fontScale.meta};
      color: #334155;
      line-height: 1.45;
    }

    .cv-skills-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .cv-skill-row {
      line-height: 1.5;
      color: #1e293b;
    }

    .cv-compact-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .cv-inline-row {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    .cv-muted {
      color: #334155;
    }

    .cv-languages-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 18px;
      line-height: 1.5;
    }

    .cv-watermark-diagonal {
      position: fixed;
      top: 46%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-30deg);
      font-size: 32pt;
      font-weight: 800;
      color: rgba(15, 23, 42, 0.055);
      white-space: nowrap;
      pointer-events: none;
      user-select: none;
      z-index: 9999;
    }

    .cv-watermark-footer {
      position: fixed;
      bottom: 4mm;
      left: 0;
      right: 0;
      text-align: center;
      font-size: 7.5pt;
      color: #94a3b8;
      pointer-events: none;
      user-select: none;
    }
  </style>
</head>
<body>
  ${watermarkHtml}
  <article class="cv-page" dir="${labels.dir}" lang="${langAttr}">
    <header class="cv-header">
      <div class="cv-header-main">
        <h1 class="cv-name">${escapeHtml(displayName)}</h1>
        ${
          displayRole
            ? `<p class="cv-role">${escapeHtml(displayRole)}</p>`
            : ""
        }
        ${
          contactItems.length
            ? `<div class="cv-contact-row">${contactItems
                .map(
                  (item, idx) =>
                    `<span class="cv-contact-item">${idx > 0 ? "• " : ""}${escapeHtml(
                      item
                    )}</span>`
                )
                .join("")}</div>`
            : ""
        }
        ${
          regionalItems.length
            ? `<div class="cv-regional-row">${regionalItems
                .map((item) => `<span>${escapeHtml(item)}</span>`)
                .join("")}</div>`
            : ""
        }
      </div>
      ${
        safePhotoUrl
          ? `<img class="cv-photo" src="${escapeHtml(safePhotoUrl)}" alt="${escapeHtml(
              displayName
            )}" />`
          : ""
      }
    </header>
    <div>${sectionsHtml}</div>
  </article>
</body>
</html>`;
}
