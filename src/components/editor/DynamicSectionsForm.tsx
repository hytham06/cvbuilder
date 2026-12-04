"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus, X } from "lucide-react";
import { createItemId } from "@/lib/resume/normalize";
import { AiImproveControl } from "@/components/editor/AiImproveControl";
import { BulletListEditor } from "@/components/editor/BulletListEditor";
import {
  moveArrayItem,
  ReorderDeleteButtons,
  SectionHeaderBar,
} from "@/components/editor/SectionControls";
import type {
  CertificationItem,
  CourseItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  LanguageProficiency,
  ProjectItem,
  ResumeContent,
  ResumeSectionKey,
  ResumeTemplateId,
  SkillGroup,
} from "@/types/resume";

interface DynamicSectionsFormProps {
  template: ResumeTemplateId;
  content: ResumeContent;
  onChange: (next: ResumeContent) => void;
}

export function DynamicSectionsForm({
  template,
  content,
  onChange,
}: DynamicSectionsFormProps) {
  const t = useTranslations("editor");
  const tCommon = useTranslations("common");
  const isBilingual = template === "bilingual";

  const [expandedSections, setExpandedSections] = useState<
    Record<ResumeSectionKey, boolean>
  >({
    summary: true,
    experience: true,
    education: false,
    skills: false,
    projects: false,
    certifications: false,
    courses: false,
    languages: false,
  });

  const [skillDrafts, setSkillDrafts] = useState<Record<string, string>>({});

  const hiddenSet = new Set<ResumeSectionKey>(content.hiddenSections);

  function toggleExpand(key: ResumeSectionKey) {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function moveSection(index: number, direction: -1 | 1) {
    onChange({
      ...content,
      sectionOrder: moveArrayItem(content.sectionOrder, index, direction),
    });
  }

  function toggleHidden(key: ResumeSectionKey) {
    const nextHidden = hiddenSet.has(key)
      ? content.hiddenSections.filter((k) => k !== key)
      : [...content.hiddenSections, key];
    onChange({ ...content, hiddenSections: nextHidden });
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-[#1e3a5f] focus:ring-2 focus:ring-[#1e3a5f]/15";

  function addExperience() {
    const item: ExperienceItem = {
      id: createItemId(),
      jobTitle: "",
      jobTitleEn: "",
      company: "",
      companyEn: "",
      location: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      bullets: [""],
    };
    onChange({ ...content, experience: [...content.experience, item] });
  }

  function addEducation() {
    const item: EducationItem = {
      id: createItemId(),
      degree: "",
      degreeEn: "",
      institution: "",
      institutionEn: "",
      location: "",
      startDate: "",
      endDate: "",
      gpa: "",
      details: "",
    };
    onChange({ ...content, education: [...content.education, item] });
  }

  function addSkillGroup() {
    const item: SkillGroup = {
      id: createItemId(),
      category: "",
      categoryEn: "",
      items: [],
    };
    onChange({ ...content, skills: [...content.skills, item] });
  }

  function addSkillToken(groupId: string) {
    const raw = (skillDrafts[groupId] ?? "").trim();
    if (!raw) return;
    const tokens = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!tokens.length) return;

    onChange({
      ...content,
      skills: content.skills.map((g) =>
        g.id === groupId ? { ...g, items: [...g.items, ...tokens] } : g
      ),
    });
    setSkillDrafts((prev) => ({ ...prev, [groupId]: "" }));
  }

  function addProject() {
    const item: ProjectItem = {
      id: createItemId(),
      name: "",
      nameEn: "",
      role: "",
      url: "",
      startDate: "",
      endDate: "",
      bullets: [""],
    };
    onChange({ ...content, projects: [...content.projects, item] });
  }

  function addCertification() {
    const item: CertificationItem = {
      id: createItemId(),
      name: "",
      issuer: "",
      date: "",
      credentialUrl: "",
    };
    onChange({
      ...content,
      certifications: [...content.certifications, item],
    });
  }

  function addCourse() {
    const item: CourseItem = {
      id: createItemId(),
      name: "",
      provider: "",
      date: "",
      hours: "",
    };
    onChange({ ...content, courses: [...content.courses, item] });
  }

  function addLanguage() {
    const item: LanguageItem = {
      id: createItemId(),
      name: "",
      nameEn: "",
      proficiency: "fluent",
    };
    onChange({ ...content, languages: [...content.languages, item] });
  }

  function renderSectionBody(key: ResumeSectionKey) {
    switch (key) {
      case "summary":
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t("summary.label")}
              </label>
              <textarea
                rows={4}
                value={content.summary}
                onChange={(e) =>
                  onChange({ ...content, summary: e.target.value })
                }
                placeholder={t("summary.placeholder")}
                className={inputClass}
              />
              <AiImproveControl
                text={content.summary}
                actionType="summary"
                language={template === "english-ltr" ? "en" : "ar"}
                context={content.personalInfo.jobTitle}
                onAccept={(improved) =>
                  onChange({ ...content, summary: improved })
                }
              />
            </div>

            {isBilingual && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t("summary.labelEn")}
                </label>
                <textarea
                  rows={4}
                  dir="ltr"
                  value={content.summaryEn ?? ""}
                  onChange={(e) =>
                    onChange({ ...content, summaryEn: e.target.value })
                  }
                  className={inputClass}
                />
                <AiImproveControl
                  text={content.summaryEn ?? ""}
                  actionType="summary"
                  language="en"
                  context={
                    content.personalInfo.jobTitleEn ||
                    content.personalInfo.jobTitle
                  }
                  onAccept={(improved) =>
                    onChange({ ...content, summaryEn: improved })
                  }
                />
              </div>
            )}
          </div>
        );

      case "experience":
        return (
          <div className="space-y-3">
            {content.experience.length === 0 && (
              <p className="text-xs text-slate-500">{t("experience.empty")}</p>
            )}
            {content.experience.map((item, idx) => {
              const updateItem = (patch: Partial<ExperienceItem>) => {
                onChange({
                  ...content,
                  experience: content.experience.map((x) =>
                    x.id === item.id ? { ...x, ...patch } : x
                  ),
                });
              };

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      {item.jobTitle || `#${idx + 1}`}
                    </span>
                    <ReorderDeleteButtons
                      index={idx}
                      total={content.experience.length}
                      onMoveUp={() =>
                        onChange({
                          ...content,
                          experience: moveArrayItem(content.experience, idx, -1),
                        })
                      }
                      onMoveDown={() =>
                        onChange({
                          ...content,
                          experience: moveArrayItem(content.experience, idx, 1),
                        })
                      }
                      onDelete={() =>
                        onChange({
                          ...content,
                          experience: content.experience.filter(
                            (x) => x.id !== item.id
                          ),
                        })
                      }
                      moveUpLabel={t("moveUp")}
                      moveDownLabel={t("moveDown")}
                      deleteLabel={tCommon("delete")}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("experience.jobTitle")}
                      </label>
                      <input
                        type="text"
                        value={item.jobTitle}
                        onChange={(e) =>
                          updateItem({ jobTitle: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    {isBilingual && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          {t("experience.jobTitleEn")}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={item.jobTitleEn ?? ""}
                          onChange={(e) =>
                            updateItem({ jobTitleEn: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("experience.company")}
                      </label>
                      <input
                        type="text"
                        value={item.company}
                        onChange={(e) =>
                          updateItem({ company: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    {isBilingual && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          {t("experience.companyEn")}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={item.companyEn ?? ""}
                          onChange={(e) =>
                            updateItem({ companyEn: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("experience.location")}
                      </label>
                      <input
                        type="text"
                        value={item.location ?? ""}
                        onChange={(e) =>
                          updateItem({ location: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          {t("experience.startDate")}
                        </label>
                        <input
                          type="text"
                          placeholder="2023-01"
                          value={item.startDate}
                          onChange={(e) =>
                            updateItem({ startDate: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          {t("experience.endDate")}
                        </label>
                        <input
                          type="text"
                          disabled={item.isCurrent}
                          placeholder="2025-06"
                          value={item.isCurrent ? "" : item.endDate ?? ""}
                          onChange={(e) =>
                            updateItem({ endDate: e.target.value })
                          }
                          className={`${inputClass} disabled:bg-slate-100`}
                        />
                      </div>
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.isCurrent}
                      onChange={(e) =>
                        updateItem({ isCurrent: e.target.checked })
                      }
                      className="h-4 w-4 rounded accent-[#1e3a5f]"
                    />
                    <span>{t("experience.isCurrent")}</span>
                  </label>

                  <BulletListEditor
                    bullets={item.bullets}
                    onChange={(bullets) => updateItem({ bullets })}
                    label={t("experience.bullets")}
                    placeholder={t("experience.bulletPlaceholder")}
                    addLabel={t("addBullet")}
                    moveUpLabel={t("moveUp")}
                    moveDownLabel={t("moveDown")}
                    removeLabel={t("removeBullet")}
                    aiActionType="experience_bullet"
                    aiContext={`${item.jobTitle} at ${item.company}`.trim()}
                    defaultLanguage={template === "english-ltr" ? "en" : "ar"}
                  />
                </div>
              );
            })}

            <button
              type="button"
              onClick={addExperience}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#1e3a5f] hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t("addItem")}</span>
            </button>
          </div>
        );

      case "education":
        return (
          <div className="space-y-3">
            {content.education.length === 0 && (
              <p className="text-xs text-slate-500">{t("education.empty")}</p>
            )}
            {content.education.map((item, idx) => {
              const updateItem = (patch: Partial<EducationItem>) => {
                onChange({
                  ...content,
                  education: content.education.map((x) =>
                    x.id === item.id ? { ...x, ...patch } : x
                  ),
                });
              };

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      {item.degree || `#${idx + 1}`}
                    </span>
                    <ReorderDeleteButtons
                      index={idx}
                      total={content.education.length}
                      onMoveUp={() =>
                        onChange({
                          ...content,
                          education: moveArrayItem(content.education, idx, -1),
                        })
                      }
                      onMoveDown={() =>
                        onChange({
                          ...content,
                          education: moveArrayItem(content.education, idx, 1),
                        })
                      }
                      onDelete={() =>
                        onChange({
                          ...content,
                          education: content.education.filter(
                            (x) => x.id !== item.id
                          ),
                        })
                      }
                      moveUpLabel={t("moveUp")}
                      moveDownLabel={t("moveDown")}
                      deleteLabel={tCommon("delete")}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("education.degree")}
                      </label>
                      <input
                        type="text"
                        value={item.degree}
                        onChange={(e) => updateItem({ degree: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    {isBilingual && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          {t("education.degreeEn")}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={item.degreeEn ?? ""}
                          onChange={(e) =>
                            updateItem({ degreeEn: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("education.institution")}
                      </label>
                      <input
                        type="text"
                        value={item.institution}
                        onChange={(e) =>
                          updateItem({ institution: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    {isBilingual && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          {t("education.institutionEn")}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={item.institutionEn ?? ""}
                          onChange={(e) =>
                            updateItem({ institutionEn: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("education.location")}
                      </label>
                      <input
                        type="text"
                        value={item.location ?? ""}
                        onChange={(e) =>
                          updateItem({ location: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          {t("education.startDate")}
                        </label>
                        <input
                          type="text"
                          placeholder="2019"
                          value={item.startDate}
                          onChange={(e) =>
                            updateItem({ startDate: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          {t("education.endDate")}
                        </label>
                        <input
                          type="text"
                          placeholder="2023"
                          value={item.endDate ?? ""}
                          onChange={(e) =>
                            updateItem({ endDate: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("education.gpa")}
                      </label>
                      <input
                        type="text"
                        value={item.gpa ?? ""}
                        onChange={(e) => updateItem({ gpa: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("education.details")}
                      </label>
                      <input
                        type="text"
                        value={item.details ?? ""}
                        onChange={(e) =>
                          updateItem({ details: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={addEducation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#1e3a5f] hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t("addItem")}</span>
            </button>
          </div>
        );

      case "skills":
        return (
          <div className="space-y-3">
            {content.skills.length === 0 && (
              <p className="text-xs text-slate-500">{t("skills.empty")}</p>
            )}
            {content.skills.map((group, idx) => {
              const updateGroup = (patch: Partial<SkillGroup>) => {
                onChange({
                  ...content,
                  skills: content.skills.map((x) =>
                    x.id === group.id ? { ...x, ...patch } : x
                  ),
                });
              };

              return (
                <div
                  key={group.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      {group.category || `#${idx + 1}`}
                    </span>
                    <ReorderDeleteButtons
                      index={idx}
                      total={content.skills.length}
                      onMoveUp={() =>
                        onChange({
                          ...content,
                          skills: moveArrayItem(content.skills, idx, -1),
                        })
                      }
                      onMoveDown={() =>
                        onChange({
                          ...content,
                          skills: moveArrayItem(content.skills, idx, 1),
                        })
                      }
                      onDelete={() =>
                        onChange({
                          ...content,
                          skills: content.skills.filter(
                            (x) => x.id !== group.id
                          ),
                        })
                      }
                      moveUpLabel={t("moveUp")}
                      moveDownLabel={t("moveDown")}
                      deleteLabel={tCommon("delete")}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("skills.category")}
                      </label>
                      <input
                        type="text"
                        value={group.category}
                        onChange={(e) =>
                          updateGroup({ category: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    {isBilingual && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          {t("skills.categoryEn")}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={group.categoryEn ?? ""}
                          onChange={(e) =>
                            updateGroup({ categoryEn: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t("skills.items")}
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        type="text"
                        value={skillDrafts[group.id] ?? ""}
                        onChange={(e) =>
                          setSkillDrafts((prev) => ({
                            ...prev,
                            [group.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addSkillToken(group.id);
                          }
                        }}
                        placeholder={t("skills.itemPlaceholder")}
                        className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs outline-none focus:border-[#1e3a5f]"
                      />
                      <button
                        type="button"
                        onClick={() => addSkillToken(group.id)}
                        className="rounded-xl bg-[#1e3a5f] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#162d4a] cursor-pointer"
                      >
                        {t("skills.addSkill")}
                      </button>
                    </div>

                    {group.items.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {group.items.map((skill, sIdx) => (
                          <span
                            key={`${skill}-${sIdx}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs text-slate-700"
                          >
                            <span>{skill}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateGroup({
                                  items: group.items.filter(
                                    (_, i) => i !== sIdx
                                  ),
                                })
                              }
                              className="text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={addSkillGroup}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#1e3a5f] hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t("addItem")}</span>
            </button>
          </div>
        );

      case "projects":
        return (
          <div className="space-y-3">
            {content.projects.length === 0 && (
              <p className="text-xs text-slate-500">{t("projects.empty")}</p>
            )}
            {content.projects.map((proj, idx) => {
              const updateItem = (patch: Partial<ProjectItem>) => {
                onChange({
                  ...content,
                  projects: content.projects.map((x) =>
                    x.id === proj.id ? { ...x, ...patch } : x
                  ),
                });
              };

              return (
                <div
                  key={proj.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      {proj.name || `#${idx + 1}`}
                    </span>
                    <ReorderDeleteButtons
                      index={idx}
                      total={content.projects.length}
                      onMoveUp={() =>
                        onChange({
                          ...content,
                          projects: moveArrayItem(content.projects, idx, -1),
                        })
                      }
                      onMoveDown={() =>
                        onChange({
                          ...content,
                          projects: moveArrayItem(content.projects, idx, 1),
                        })
                      }
                      onDelete={() =>
                        onChange({
                          ...content,
                          projects: content.projects.filter(
                            (x) => x.id !== proj.id
                          ),
                        })
                      }
                      moveUpLabel={t("moveUp")}
                      moveDownLabel={t("moveDown")}
                      deleteLabel={tCommon("delete")}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("projects.name")}
                      </label>
                      <input
                        type="text"
                        value={proj.name}
                        onChange={(e) => updateItem({ name: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    {isBilingual && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          {t("projects.nameEn")}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={proj.nameEn ?? ""}
                          onChange={(e) =>
                            updateItem({ nameEn: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("projects.role")}
                      </label>
                      <input
                        type="text"
                        value={proj.role ?? ""}
                        onChange={(e) => updateItem({ role: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("projects.url")}
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={proj.url ?? ""}
                        onChange={(e) => updateItem({ url: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("projects.startDate")}
                      </label>
                      <input
                        type="text"
                        value={proj.startDate ?? ""}
                        onChange={(e) =>
                          updateItem({ startDate: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("projects.endDate")}
                      </label>
                      <input
                        type="text"
                        value={proj.endDate ?? ""}
                        onChange={(e) =>
                          updateItem({ endDate: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <BulletListEditor
                    bullets={proj.bullets}
                    onChange={(bullets) => updateItem({ bullets })}
                    label={t("projects.bullets")}
                    placeholder={t("projects.bulletPlaceholder")}
                    addLabel={t("addBullet")}
                    moveUpLabel={t("moveUp")}
                    moveDownLabel={t("moveDown")}
                    removeLabel={t("removeBullet")}
                    aiActionType="project_bullet"
                    aiContext={`${proj.name} ${proj.role ?? ""}`.trim()}
                    defaultLanguage={template === "english-ltr" ? "en" : "ar"}
                  />
                </div>
              );
            })}

            <button
              type="button"
              onClick={addProject}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#1e3a5f] hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t("addItem")}</span>
            </button>
          </div>
        );

      case "certifications":
        return (
          <div className="space-y-3">
            {content.certifications.length === 0 && (
              <p className="text-xs text-slate-500">
                {t("certifications.empty")}
              </p>
            )}
            {content.certifications.map((cert, idx) => {
              const updateItem = (patch: Partial<CertificationItem>) => {
                onChange({
                  ...content,
                  certifications: content.certifications.map((x) =>
                    x.id === cert.id ? { ...x, ...patch } : x
                  ),
                });
              };

              return (
                <div
                  key={cert.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      {cert.name || `#${idx + 1}`}
                    </span>
                    <ReorderDeleteButtons
                      index={idx}
                      total={content.certifications.length}
                      onMoveUp={() =>
                        onChange({
                          ...content,
                          certifications: moveArrayItem(
                            content.certifications,
                            idx,
                            -1
                          ),
                        })
                      }
                      onMoveDown={() =>
                        onChange({
                          ...content,
                          certifications: moveArrayItem(
                            content.certifications,
                            idx,
                            1
                          ),
                        })
                      }
                      onDelete={() =>
                        onChange({
                          ...content,
                          certifications: content.certifications.filter(
                            (x) => x.id !== cert.id
                          ),
                        })
                      }
                      moveUpLabel={t("moveUp")}
                      moveDownLabel={t("moveDown")}
                      deleteLabel={tCommon("delete")}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("certifications.name")}
                      </label>
                      <input
                        type="text"
                        value={cert.name}
                        onChange={(e) => updateItem({ name: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("certifications.issuer")}
                      </label>
                      <input
                        type="text"
                        value={cert.issuer}
                        onChange={(e) => updateItem({ issuer: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("certifications.date")}
                      </label>
                      <input
                        type="text"
                        value={cert.date ?? ""}
                        onChange={(e) => updateItem({ date: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("certifications.credentialUrl")}
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={cert.credentialUrl ?? ""}
                        onChange={(e) =>
                          updateItem({ credentialUrl: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={addCertification}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#1e3a5f] hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t("addItem")}</span>
            </button>
          </div>
        );

      case "courses":
        return (
          <div className="space-y-3">
            {content.courses.length === 0 && (
              <p className="text-xs text-slate-500">{t("courses.empty")}</p>
            )}
            {content.courses.map((course, idx) => {
              const updateItem = (patch: Partial<CourseItem>) => {
                onChange({
                  ...content,
                  courses: content.courses.map((x) =>
                    x.id === course.id ? { ...x, ...patch } : x
                  ),
                });
              };

              return (
                <div
                  key={course.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      {course.name || `#${idx + 1}`}
                    </span>
                    <ReorderDeleteButtons
                      index={idx}
                      total={content.courses.length}
                      onMoveUp={() =>
                        onChange({
                          ...content,
                          courses: moveArrayItem(content.courses, idx, -1),
                        })
                      }
                      onMoveDown={() =>
                        onChange({
                          ...content,
                          courses: moveArrayItem(content.courses, idx, 1),
                        })
                      }
                      onDelete={() =>
                        onChange({
                          ...content,
                          courses: content.courses.filter(
                            (x) => x.id !== course.id
                          ),
                        })
                      }
                      moveUpLabel={t("moveUp")}
                      moveDownLabel={t("moveDown")}
                      deleteLabel={tCommon("delete")}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("courses.name")}
                      </label>
                      <input
                        type="text"
                        value={course.name}
                        onChange={(e) => updateItem({ name: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("courses.provider")}
                      </label>
                      <input
                        type="text"
                        value={course.provider}
                        onChange={(e) =>
                          updateItem({ provider: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("courses.date")}
                      </label>
                      <input
                        type="text"
                        value={course.date ?? ""}
                        onChange={(e) => updateItem({ date: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("courses.hours")}
                      </label>
                      <input
                        type="text"
                        value={course.hours ?? ""}
                        onChange={(e) => updateItem({ hours: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={addCourse}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#1e3a5f] hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t("addItem")}</span>
            </button>
          </div>
        );

      case "languages":
        return (
          <div className="space-y-3">
            {content.languages.length === 0 && (
              <p className="text-xs text-slate-500">{t("languages.empty")}</p>
            )}
            {content.languages.map((lang, idx) => {
              const updateItem = (patch: Partial<LanguageItem>) => {
                onChange({
                  ...content,
                  languages: content.languages.map((x) =>
                    x.id === lang.id ? { ...x, ...patch } : x
                  ),
                });
              };

              return (
                <div
                  key={lang.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      {lang.name || `#${idx + 1}`}
                    </span>
                    <ReorderDeleteButtons
                      index={idx}
                      total={content.languages.length}
                      onMoveUp={() =>
                        onChange({
                          ...content,
                          languages: moveArrayItem(content.languages, idx, -1),
                        })
                      }
                      onMoveDown={() =>
                        onChange({
                          ...content,
                          languages: moveArrayItem(content.languages, idx, 1),
                        })
                      }
                      onDelete={() =>
                        onChange({
                          ...content,
                          languages: content.languages.filter(
                            (x) => x.id !== lang.id
                          ),
                        })
                      }
                      moveUpLabel={t("moveUp")}
                      moveDownLabel={t("moveDown")}
                      deleteLabel={tCommon("delete")}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("languages.name")}
                      </label>
                      <input
                        type="text"
                        value={lang.name}
                        onChange={(e) => updateItem({ name: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    {isBilingual && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          {t("languages.nameEn")}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={lang.nameEn ?? ""}
                          onChange={(e) =>
                            updateItem({ nameEn: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("languages.proficiency")}
                      </label>
                      <select
                        value={lang.proficiency}
                        onChange={(e) =>
                          updateItem({
                            proficiency: e.target.value as LanguageProficiency,
                          })
                        }
                        className={inputClass}
                      >
                        {(
                          [
                            "native",
                            "fluent",
                            "advanced",
                            "intermediate",
                            "basic",
                          ] as const
                        ).map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {t(`languages.levels.${lvl}`)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={addLanguage}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#1e3a5f] hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t("addItem")}</span>
            </button>
          </div>
        );
    }
  }

  return (
    <div className="space-y-4">
      {content.sectionOrder.map((key, index) => {
        const isHidden = hiddenSet.has(key);
        const isExpanded = expandedSections[key];

        return (
          <section
            key={key}
            className={`rounded-2xl border bg-white shadow-xs transition ${
              isHidden ? "border-slate-200/70 opacity-75" : "border-slate-200"
            }`}
          >
            <SectionHeaderBar
              title={t(`sections.${key}`)}
              index={index}
              total={content.sectionOrder.length}
              isHidden={isHidden}
              isExpanded={isExpanded}
              onToggleExpand={() => toggleExpand(key)}
              onMoveUp={() => moveSection(index, -1)}
              onMoveDown={() => moveSection(index, 1)}
              onToggleHidden={() => toggleHidden(key)}
              labels={{
                moveUp: t("moveUp"),
                moveDown: t("moveDown"),
                show: t("showSection"),
                hide: t("hideSection"),
                hiddenBadge: t("hiddenBadge"),
              }}
            />

            {isExpanded && <div className="p-4">{renderSectionBody(key)}</div>}
          </section>
        );
      })}
    </div>
  );
}
