"use client";

import { useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { Loader2, Upload, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ALLOWED_PHOTO_MIMES } from "@/lib/validation";
import type { PersonalInfo, ResumeTemplateId } from "@/types/resume";

interface PersonalInfoFormProps {
  userId: string;
  template: ResumeTemplateId;
  value: PersonalInfo;
  onChange: (next: PersonalInfo) => void;
}

export function PersonalInfoForm({
  userId,
  template,
  value,
  onChange,
}: PersonalInfoFormProps) {
  const t = useTranslations("editor.personal");
  const tCommon = useTranslations("common");
  const isBilingual = template === "bilingual";

  const [expanded, setExpanded] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  function updateField<K extends keyof PersonalInfo>(
    key: K,
    fieldValue: PersonalInfo[K]
  ) {
    onChange({ ...value, [key]: fieldValue });
  }

  function updateToggle(
    key: keyof PersonalInfo["toggles"],
    checked: boolean
  ) {
    onChange({
      ...value,
      toggles: {
        ...value.toggles,
        [key]: checked,
      },
    });
  }

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const ext = ALLOWED_PHOTO_MIMES[file.type];
    if (!ext || file.size > 2 * 1024 * 1024) {
      setUploadError(t("photoHint"));
      e.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const filePath = `${userId}/avatar-${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("profile-photos")
        .upload(filePath, file, { upsert: true });

      if (error) {
        setUploadError(error.message);
        return;
      }

      const { data } = supabase.storage
        .from("profile-photos")
        .getPublicUrl(filePath);

      updateField("photoUrl", data.publicUrl);
    } catch {
      setUploadError(tCommon("errorGeneric"));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#1e3a5f] focus:ring-2 focus:ring-[#1e3a5f]/15";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between border-b border-slate-100 px-4 py-3.5 text-start cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1e3a5f]/10 text-[#1e3a5f]">
            <User className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              {t("title")}
            </h2>
            <p className="text-xs text-slate-500">{t("subtitle")}</p>
          </div>
        </div>
        <span className="text-xs text-slate-400">{expanded ? "▾" : "▸"}</span>
      </button>

      {expanded && (
        <div className="space-y-4 p-4">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t("fullName")}
              </label>
              <input
                type="text"
                value={value.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
                className={inputClass}
              />
            </div>

            {isBilingual && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t("fullNameEn")}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={value.fullNameEn ?? ""}
                  onChange={(e) => updateField("fullNameEn", e.target.value)}
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t("jobTitle")}
              </label>
              <input
                type="text"
                value={value.jobTitle}
                onChange={(e) => updateField("jobTitle", e.target.value)}
                className={inputClass}
              />
            </div>

            {isBilingual && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t("jobTitleEn")}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={value.jobTitleEn ?? ""}
                  onChange={(e) => updateField("jobTitleEn", e.target.value)}
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t("email")}
              </label>
              <input
                type="email"
                dir="ltr"
                value={value.email}
                onChange={(e) => updateField("email", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t("phone")}
              </label>
              <input
                type="tel"
                dir="ltr"
                value={value.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t("location")}
              </label>
              <input
                type="text"
                value={value.location}
                onChange={(e) => updateField("location", e.target.value)}
                className={inputClass}
              />
            </div>

            {isBilingual && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t("locationEn")}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={value.locationEn ?? ""}
                  onChange={(e) => updateField("locationEn", e.target.value)}
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t("linkedin")}
              </label>
              <input
                type="url"
                dir="ltr"
                value={value.linkedin ?? ""}
                onChange={(e) => updateField("linkedin", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t("website")}
              </label>
              <input
                type="url"
                dir="ltr"
                value={value.website ?? ""}
                onChange={(e) => updateField("website", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Regional Jordan & Gulf Toggles */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-3">
            <h3 className="text-xs font-bold text-slate-700">
              {t("regionalTitle")}
            </h3>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={value.toggles.showPhoto}
                  onChange={(e) => updateToggle("showPhoto", e.target.checked)}
                  className="h-4 w-4 rounded accent-[#1e3a5f]"
                />
                <span>{t("showPhoto")}</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={value.toggles.showNationality}
                  onChange={(e) =>
                    updateToggle("showNationality", e.target.checked)
                  }
                  className="h-4 w-4 rounded accent-[#1e3a5f]"
                />
                <span>{t("showNationality")}</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={value.toggles.showDateOfBirth}
                  onChange={(e) =>
                    updateToggle("showDateOfBirth", e.target.checked)
                  }
                  className="h-4 w-4 rounded accent-[#1e3a5f]"
                />
                <span>{t("showDateOfBirth")}</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={value.toggles.showMaritalStatus}
                  onChange={(e) =>
                    updateToggle("showMaritalStatus", e.target.checked)
                  }
                  className="h-4 w-4 rounded accent-[#1e3a5f]"
                />
                <span>{t("showMaritalStatus")}</span>
              </label>
            </div>

            {value.toggles.showPhoto && (
              <div className="pt-2 border-t border-slate-200/80">
                <label className="block text-xs font-semibold text-slate-700">
                  {t("photoUrl")}
                </label>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <input
                    type="url"
                    dir="ltr"
                    value={value.photoUrl ?? ""}
                    onChange={(e) => updateField("photoUrl", e.target.value)}
                    placeholder="https://..."
                    className="flex-1 min-w-[180px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#1e3a5f]"
                  />
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {uploading ? t("uploadingPhoto") : t("uploadPhoto")}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handlePhotoUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {t("photoHint")}
                </p>
                {uploadError && (
                  <p className="mt-1 text-xs text-red-600">{uploadError}</p>
                )}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              {value.toggles.showNationality && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t("nationality")}
                    </label>
                    <input
                      type="text"
                      value={value.nationality ?? ""}
                      onChange={(e) =>
                        updateField("nationality", e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                  {isBilingual && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("nationalityEn")}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={value.nationalityEn ?? ""}
                        onChange={(e) =>
                          updateField("nationalityEn", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>
                  )}
                </>
              )}

              {value.toggles.showDateOfBirth && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t("dateOfBirth")}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="1998-05-14"
                    value={value.dateOfBirth ?? ""}
                    onChange={(e) =>
                      updateField("dateOfBirth", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              )}

              {value.toggles.showMaritalStatus && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t("maritalStatus")}
                    </label>
                    <input
                      type="text"
                      value={value.maritalStatus ?? ""}
                      onChange={(e) =>
                        updateField("maritalStatus", e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                  {isBilingual && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t("maritalStatusEn")}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={value.maritalStatusEn ?? ""}
                        onChange={(e) =>
                          updateField("maritalStatusEn", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
