"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { AiImproveControl } from "@/components/editor/AiImproveControl";
import { moveArrayItem } from "@/components/editor/SectionControls";
import type { AiActionType, AppLocale } from "@/types/database";

interface BulletListEditorProps {
  bullets: string[];
  onChange: (next: string[]) => void;
  label: string;
  placeholder: string;
  addLabel: string;
  moveUpLabel: string;
  moveDownLabel: string;
  removeLabel: string;
  aiActionType?: Extract<AiActionType, "experience_bullet" | "project_bullet">;
  aiContext?: string;
  defaultLanguage?: AppLocale;
}

function resolveBulletLanguage(
  text: string,
  fallback: AppLocale
): AppLocale {
  if (/[\u0600-\u06FF]/.test(text)) return "ar";
  if (/[A-Za-z]/.test(text)) return "en";
  return fallback;
}

export function BulletListEditor({
  bullets,
  onChange,
  label,
  placeholder,
  addLabel,
  moveUpLabel,
  moveDownLabel,
  removeLabel,
  aiActionType,
  aiContext,
  defaultLanguage = "ar",
}: BulletListEditorProps) {
  function handleUpdate(index: number, value: string) {
    const next = [...bullets];
    next[index] = value;
    onChange(next);
  }

  function handleAdd() {
    onChange([...bullets, ""]);
  }

  function handleRemove(index: number) {
    onChange(bullets.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#1e3a5f] hover:bg-slate-200 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{addLabel}</span>
        </button>
      </div>

      <div className="space-y-3">
        {bullets.map((bullet, idx) => (
          <div key={idx} className="space-y-1">
            <div className="flex items-start gap-1.5">
              <textarea
                rows={2}
                value={bullet}
                onChange={(e) => handleUpdate(idx, e.target.value)}
                placeholder={placeholder}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#1e3a5f] focus:ring-2 focus:ring-[#1e3a5f]/15"
              />
              <div className="flex flex-col gap-0.5 pt-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onChange(moveArrayItem(bullets, idx, -1))}
                  title={moveUpLabel}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === bullets.length - 1}
                  onClick={() => onChange(moveArrayItem(bullets, idx, 1))}
                  title={moveDownLabel}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  title={removeLabel}
                  className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {aiActionType && (
              <AiImproveControl
                text={bullet}
                actionType={aiActionType}
                language={resolveBulletLanguage(bullet, defaultLanguage)}
                context={aiContext}
                onAccept={(improved) => handleUpdate(idx, improved)}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
