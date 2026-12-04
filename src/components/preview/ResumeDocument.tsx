import type { CSSProperties } from "react";
import { getResumeFontCss } from "@/lib/fonts";
import { getTemplateLabels } from "@/lib/resume/template-labels";
import type {
  ResumeContent,
  ResumeSectionKey,
  ResumeStyle,
  ResumeTemplateId,
} from "@/types/resume";

interface ResumeDocumentProps {
  template: ResumeTemplateId;
  content: ResumeContent;
  style: ResumeStyle;
  showWatermark?: boolean;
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
  { pagePadding: string; sectionGap: string; itemGap: string }
> = {
  compact: {
    pagePadding: "11mm 13mm",
    sectionGap: "10px",
    itemGap: "7px",
  },
  normal: {
    pagePadding: "14mm 15mm",
    sectionGap: "14px",
    itemGap: "10px",
  },
  relaxed: {
    pagePadding: "16mm 17mm",
    sectionGap: "18px",
    itemGap: "13px",
  },
};

function joinDual(primary?: string, secondary?: string, isBilingual?: boolean) {
  const p = primary?.trim() ?? "";
  const s = secondary?.trim() ?? "";
  if (!isBilingual) return p || s;
  if (p && s && p !== s) return `${p} | ${s}`;
  return p || s;
}

export function ResumeDocument({
  template,
  content,
  style,
  showWatermark = false,
}: ResumeDocumentProps) {
  const labels = getTemplateLabels(template);
  const isBilingual = template === "bilingual";
  const fontScale = FONT_SCALE_MAP[style.fontSize] ?? FONT_SCALE_MAP.md;
  const spacing = SPACING_MAP[style.spacing] ?? SPACING_MAP.normal;
  const accent = style.accentColor || "#1e3a5f";
  const fontFamily = getResumeFontCss(style.fontFamily);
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

  const sectionTitleStyle: CSSProperties = {
    fontSize: fontScale.sectionTitle,
    fontWeight: 700,
    color: accent,
    borderBottom: `1.5px solid ${accent}`,
    paddingBottom: "3px",
    marginBottom: "6px",
    letterSpacing: template === "english-ltr" ? "0.02em" : undefined,
  };

  const entryStyle: CSSProperties = {
    breakInside: "avoid",
    pageBreakInside: "avoid",
  };

  function renderSection(sectionKey: ResumeSectionKey) {
    if (hiddenSet.has(sectionKey)) return null;

    switch (sectionKey) {
      case "summary": {
        const hasAr = Boolean(content.summary?.trim());
        const hasEn = isBilingual && Boolean(content.summaryEn?.trim());
        if (!hasAr && !hasEn) return null;

        return (
          <section key="summary" style={{ marginTop: spacing.sectionGap }}>
            <h2 style={sectionTitleStyle}>{labels.sections.summary}</h2>
            {hasAr && (
              <p
                style={{
                  margin: 0,
                  lineHeight: 1.55,
                  color: "#1e293b",
                  whiteSpace: "pre-line",
                }}
              >
                {content.summary}
              </p>
            )}
            {hasEn && (
              <p
                dir="ltr"
                style={{
                  margin: hasAr ? "5px 0 0 0" : 0,
                  lineHeight: 1.5,
                  color: "#334155",
                  textAlign: "left",
                  whiteSpace: "pre-line",
                }}
              >
                {content.summaryEn}
              </p>
            )}
          </section>
        );
      }

      case "experience": {
        if (!content.experience.length) return null;
        return (
          <section key="experience" style={{ marginTop: spacing.sectionGap }}>
            <h2 style={sectionTitleStyle}>{labels.sections.experience}</h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: spacing.itemGap,
              }}
            >
              {content.experience.map((item) => {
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
                const cleanBullets = item.bullets.filter((b) => b.trim());

                return (
                  <div key={item.id} style={entryStyle}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <h3
                        style={{
                          margin: 0,
                          fontSize: fontScale.itemTitle,
                          fontWeight: 700,
                          color: "#0f172a",
                        }}
                      >
                        {title}
                        {company ? ` — ${company}` : ""}
                      </h3>
                      {(dateRange || item.location) && (
                        <span
                          style={{
                            fontSize: fontScale.meta,
                            color: "#475569",
                            fontWeight: 500,
                          }}
                        >
                          {[item.location, dateRange].filter(Boolean).join(" | ")}
                        </span>
                      )}
                    </div>
                    {cleanBullets.length > 0 && (
                      <ul
                        style={{
                          margin: "4px 0 0 0",
                          paddingInlineStart: "18px",
                          lineHeight: 1.5,
                          color: "#1e293b",
                        }}
                      >
                        {cleanBullets.map((bullet, idx) => (
                          <li key={idx} style={{ marginBottom: "2px" }}>
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case "education": {
        if (!content.education.length) return null;
        return (
          <section key="education" style={{ marginTop: spacing.sectionGap }}>
            <h2 style={sectionTitleStyle}>{labels.sections.education}</h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: spacing.itemGap,
              }}
            >
              {content.education.map((item) => {
                const degree = joinDual(item.degree, item.degreeEn, isBilingual);
                const institution = joinDual(
                  item.institution,
                  item.institutionEn,
                  isBilingual
                );
                const dateRange = [item.startDate, item.endDate]
                  .filter(Boolean)
                  .join(" – ");

                return (
                  <div key={item.id} style={entryStyle}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <h3
                        style={{
                          margin: 0,
                          fontSize: fontScale.itemTitle,
                          fontWeight: 700,
                          color: "#0f172a",
                        }}
                      >
                        {degree}
                      </h3>
                      {dateRange && (
                        <span
                          style={{
                            fontSize: fontScale.meta,
                            color: "#475569",
                            fontWeight: 500,
                          }}
                        >
                          {dateRange}
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: fontScale.meta,
                        color: "#334155",
                        marginTop: "2px",
                      }}
                    >
                      {[
                        institution,
                        item.location,
                        item.gpa ? `${labels.gpa} ${item.gpa}` : "",
                      ]
                        .filter(Boolean)
                        .join(" | ")}
                    </div>
                    {item.details?.trim() && (
                      <p
                        style={{
                          margin: "3px 0 0 0",
                          fontSize: fontScale.meta,
                          color: "#334155",
                          lineHeight: 1.45,
                        }}
                      >
                        {item.details}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case "skills": {
        const populated = content.skills.filter(
          (g) => g.category.trim() || g.items.some((s) => s.trim())
        );
        if (!populated.length) return null;

        return (
          <section key="skills" style={{ marginTop: spacing.sectionGap }}>
            <h2 style={sectionTitleStyle}>{labels.sections.skills}</h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "4px",
              }}
            >
              {populated.map((group) => {
                const category = joinDual(
                  group.category,
                  group.categoryEn,
                  isBilingual
                );
                const skillsText = group.items
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .join(" • ");

                return (
                  <div key={group.id} style={{ lineHeight: 1.5, ...entryStyle }}>
                    {category && (
                      <strong style={{ color: "#0f172a" }}>{category}: </strong>
                    )}
                    <span style={{ color: "#1e293b" }}>{skillsText}</span>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case "projects": {
        if (!content.projects.length) return null;
        return (
          <section key="projects" style={{ marginTop: spacing.sectionGap }}>
            <h2 style={sectionTitleStyle}>{labels.sections.projects}</h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: spacing.itemGap,
              }}
            >
              {content.projects.map((proj) => {
                const name = joinDual(proj.name, proj.nameEn, isBilingual);
                const dateRange = [proj.startDate, proj.endDate]
                  .filter(Boolean)
                  .join(" – ");
                const cleanBullets = proj.bullets.filter((b) => b.trim());

                return (
                  <div key={proj.id} style={entryStyle}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <h3
                        style={{
                          margin: 0,
                          fontSize: fontScale.itemTitle,
                          fontWeight: 700,
                          color: "#0f172a",
                        }}
                      >
                        {name}
                        {proj.role ? ` — ${proj.role}` : ""}
                      </h3>
                      {(dateRange || proj.url) && (
                        <span
                          style={{
                            fontSize: fontScale.meta,
                            color: "#475569",
                          }}
                        >
                          {[proj.url, dateRange].filter(Boolean).join(" | ")}
                        </span>
                      )}
                    </div>
                    {cleanBullets.length > 0 && (
                      <ul
                        style={{
                          margin: "4px 0 0 0",
                          paddingInlineStart: "18px",
                          lineHeight: 1.5,
                          color: "#1e293b",
                        }}
                      >
                        {cleanBullets.map((bullet, idx) => (
                          <li key={idx} style={{ marginBottom: "2px" }}>
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case "certifications": {
        if (!content.certifications.length) return null;
        return (
          <section
            key="certifications"
            style={{ marginTop: spacing.sectionGap }}
          >
            <h2 style={sectionTitleStyle}>{labels.sections.certifications}</h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "5px",
              }}
            >
              {content.certifications.map((cert) => (
                <div
                  key={cert.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "8px",
                    flexWrap: "wrap",
                    ...entryStyle,
                  }}
                >
                  <div>
                    <strong style={{ color: "#0f172a" }}>{cert.name}</strong>
                    {cert.issuer && (
                      <span style={{ color: "#334155" }}> — {cert.issuer}</span>
                    )}
                  </div>
                  {(cert.date || cert.credentialUrl) && (
                    <span
                      style={{
                        fontSize: fontScale.meta,
                        color: "#475569",
                      }}
                    >
                      {[cert.date, cert.credentialUrl]
                        .filter(Boolean)
                        .join(" | ")}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case "courses": {
        if (!content.courses.length) return null;
        return (
          <section key="courses" style={{ marginTop: spacing.sectionGap }}>
            <h2 style={sectionTitleStyle}>{labels.sections.courses}</h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "5px",
              }}
            >
              {content.courses.map((course) => (
                <div
                  key={course.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "8px",
                    flexWrap: "wrap",
                    ...entryStyle,
                  }}
                >
                  <div>
                    <strong style={{ color: "#0f172a" }}>{course.name}</strong>
                    {course.provider && (
                      <span style={{ color: "#334155" }}>
                        {" "}
                        — {course.provider}
                      </span>
                    )}
                  </div>
                  {(course.date || course.hours) && (
                    <span
                      style={{
                        fontSize: fontScale.meta,
                        color: "#475569",
                      }}
                    >
                      {[
                        course.hours ? `${course.hours} ${labels.hours}` : "",
                        course.date,
                      ]
                        .filter(Boolean)
                        .join(" | ")}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case "languages": {
        if (!content.languages.length) return null;
        return (
          <section key="languages" style={{ marginTop: spacing.sectionGap }}>
            <h2 style={sectionTitleStyle}>{labels.sections.languages}</h2>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px 18px",
                lineHeight: 1.5,
              }}
            >
              {content.languages.map((lang) => {
                const name = joinDual(lang.name, lang.nameEn, isBilingual);
                return (
                  <div key={lang.id} style={entryStyle}>
                    <strong style={{ color: "#0f172a" }}>{name}:</strong>{" "}
                    <span style={{ color: "#334155" }}>
                      {labels.proficiency[lang.proficiency]}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }
    }
  }

  return (
    <article
      dir={labels.dir}
      lang={template === "english-ltr" ? "en" : "ar"}
      style={{
        position: "relative",
        width: "210mm",
        minHeight: "297mm",
        backgroundColor: "#ffffff",
        color: "#0f172a",
        padding: spacing.pagePadding,
        fontFamily,
        fontSize: fontScale.base,
        boxSizing: "border-box",
      }}
    >
      {/* Semantic ATS-safe Header */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "14px",
          borderBottom: `2px solid ${accent}`,
          paddingBottom: "10px",
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              fontSize: fontScale.name,
              fontWeight: 800,
              color: accent,
              lineHeight: 1.2,
            }}
          >
            {displayName}
          </h1>

          {displayRole && (
            <p
              style={{
                margin: "3px 0 0 0",
                fontSize: fontScale.role,
                fontWeight: 600,
                color: "#334155",
              }}
            >
              {displayRole}
            </p>
          )}

          {contactItems.length > 0 && (
            <div
              style={{
                marginTop: "7px",
                display: "flex",
                flexWrap: "wrap",
                gap: "4px 10px",
                fontSize: fontScale.meta,
                color: "#334155",
              }}
            >
              {contactItems.map((item, idx) => (
                <span key={idx}>
                  {idx > 0 ? "• " : ""}
                  {item}
                </span>
              ))}
            </div>
          )}

          {regionalItems.length > 0 && (
            <div
              style={{
                marginTop: "4px",
                display: "flex",
                flexWrap: "wrap",
                gap: "4px 12px",
                fontSize: fontScale.meta,
                color: "#475569",
              }}
            >
              {regionalItems.map((item, idx) => (
                <span key={idx}>{item}</span>
              ))}
            </div>
          )}
        </div>

        {personalInfo.toggles.showPhoto && personalInfo.photoUrl?.trim() && (
          <div style={{ flexShrink: 0 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={personalInfo.photoUrl}
              alt={displayName}
              style={{
                width: "24mm",
                height: "24mm",
                objectFit: "cover",
                borderRadius: "6px",
                border: `1.5px solid ${accent}`,
              }}
            />
          </div>
        )}
      </header>

      {/* Ordered Sections */}
      <div>{content.sectionOrder.map((key) => renderSection(key))}</div>

      {showWatermark && (
        <footer
          style={{
            marginTop: "16px",
            paddingTop: "6px",
            borderTop: "1px dashed #cbd5e1",
            textAlign: "center",
            fontSize: "8pt",
            color: "#94a3b8",
          }}
        >
          Created with CVBuilder — cvbuilder.jo
        </footer>
      )}
    </article>
  );
}
