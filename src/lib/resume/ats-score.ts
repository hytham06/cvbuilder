import { normalizeResumeContent } from "@/lib/resume/normalize";

/**
 * Deterministic ATS readiness score (0-100) computed from resume structure
 * and section completeness so Dashboard KPIs reflect real resume data.
 */
export function computeResumeAtsScore(rawContent: unknown): number {
  const content = normalizeResumeContent(rawContent);
  let score = 15; // Base ATS-compliant single-column template score

  const info = content.personalInfo;
  if (info.fullName.trim().length >= 3) score += 8;
  if (info.jobTitle.trim().length >= 2) score += 7;
  if (info.email.trim().includes("@")) score += 5;
  if (info.phone.trim().length >= 6) score += 5;
  if (info.location.trim().length >= 2) score += 3;

  const summaryLen = content.summary.trim().length;
  if (summaryLen >= 120) score += 12;
  else if (summaryLen >= 40) score += 6;

  if (content.experience.length >= 2) score += 16;
  else if (content.experience.length === 1) score += 10;

  const totalBullets = content.experience.reduce(
    (acc, item) => acc + item.bullets.filter((b) => b.trim().length > 10).length,
    0
  );
  if (totalBullets >= 4) score += 10;
  else if (totalBullets >= 1) score += 5;

  if (content.education.length >= 1) score += 8;

  const totalSkills = content.skills.reduce(
    (acc, group) => acc + group.items.filter((s) => s.trim().length > 0).length,
    0
  );
  if (totalSkills >= 6) score += 7;
  else if (totalSkills >= 3) score += 4;

  if (
    content.languages.length >= 1 ||
    content.projects.length >= 1 ||
    content.certifications.length >= 1
  ) {
    score += 4;
  }

  return Math.min(100, Math.max(15, score));
}

export function resumeContentToPlainText(rawContent: unknown, title?: string): string {
  const content = normalizeResumeContent(rawContent);
  const lines: string[] = [];

  if (title) lines.push(`Resume Title: ${title}`);
  const p = content.personalInfo;
  if (p.fullName) lines.push(`Name: ${p.fullName}`);
  if (p.jobTitle) lines.push(`Target Role: ${p.jobTitle}`);
  if (p.location) lines.push(`Location: ${p.location}`);

  if (content.summary.trim()) {
    lines.push(`\nSummary:\n${content.summary.trim()}`);
  }

  if (content.experience.length > 0) {
    lines.push("\nExperience:");
    for (const exp of content.experience) {
      lines.push(
        `- ${exp.jobTitle} at ${exp.company} (${exp.startDate} - ${exp.isCurrent ? "Present" : exp.endDate || ""})`
      );
      for (const b of exp.bullets) {
        if (b.trim()) lines.push(`  * ${b.trim()}`);
      }
    }
  }

  if (content.education.length > 0) {
    lines.push("\nEducation:");
    for (const edu of content.education) {
      lines.push(
        `- ${edu.degree} - ${edu.institution}${edu.details ? ` (${edu.details})` : ""}`
      );
    }
  }

  if (content.skills.length > 0) {
    const skillText = content.skills
      .map((g) => `${g.category ? `${g.category}: ` : ""}${g.items.join(", ")}`)
      .filter(Boolean)
      .join(" | ");
    if (skillText) lines.push(`\nSkills: ${skillText}`);
  }

  if (content.projects.length > 0) {
    lines.push("\nProjects:");
    for (const proj of content.projects) {
      lines.push(`- ${proj.name}${proj.role ? ` (${proj.role})` : ""}`);
      for (const b of proj.bullets) {
        if (b.trim()) lines.push(`  * ${b.trim()}`);
      }
    }
  }

  if (content.certifications.length > 0) {
    lines.push("\nCertifications:");
    for (const cert of content.certifications) {
      lines.push(`- ${cert.name} (${cert.issuer})`);
    }
  }

  if (content.languages.length > 0) {
    lines.push(
      `\nLanguages: ${content.languages.map((l) => `${l.name} (${l.proficiency})`).join(", ")}`
    );
  }

  return lines.join("\n").slice(0, 6000);
}
