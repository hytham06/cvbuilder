"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, Trash2 } from "lucide-react";

export function moveArrayItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= items.length) return items;
  const copy = [...items];
  const [moved] = copy.splice(index, 1);
  copy.splice(targetIndex, 0, moved);
  return copy;
}

interface ReorderDeleteButtonsProps {
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
  moveUpLabel: string;
  moveDownLabel: string;
  deleteLabel: string;
}

export function ReorderDeleteButtons({
  index,
  total,
  onMoveUp,
  onMoveDown,
  onDelete,
  moveUpLabel,
  moveDownLabel,
  deleteLabel,
}: ReorderDeleteButtonsProps) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        disabled={index === 0}
        onClick={onMoveUp}
        title={moveUpLabel}
        aria-label={moveUpLabel}
        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-35 cursor-pointer disabled:cursor-default"
      >
        <ArrowUp className="h-4 w-4" />
      </button>
      <button
        type="button"
        disabled={index === total - 1}
        onClick={onMoveDown}
        title={moveDownLabel}
        aria-label={moveDownLabel}
        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-35 cursor-pointer disabled:cursor-default"
      >
        <ArrowDown className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        title={deleteLabel}
        aria-label={deleteLabel}
        className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

interface SectionHeaderBarProps {
  title: string;
  index: number;
  total: number;
  isHidden: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onToggleHidden: () => void;
  labels: {
    moveUp: string;
    moveDown: string;
    show: string;
    hide: string;
    hiddenBadge: string;
  };
}

export function SectionHeaderBar({
  title,
  index,
  total,
  isHidden,
  isExpanded,
  onToggleExpand,
  onMoveUp,
  onMoveDown,
  onToggleHidden,
  labels,
}: SectionHeaderBarProps) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
      <button
        type="button"
        onClick={onToggleExpand}
        className="flex flex-1 items-center gap-2 text-start font-bold text-slate-900 cursor-pointer"
      >
        <span className="text-sm sm:text-base">{title}</span>
        {isHidden && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
            {labels.hiddenBadge}
          </span>
        )}
        <span className="text-xs font-normal text-slate-400">
          {isExpanded ? "▾" : "▸"}
        </span>
      </button>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onToggleHidden}
          title={isHidden ? labels.show : labels.hide}
          aria-label={isHidden ? labels.show : labels.hide}
          className={`rounded-lg p-1.5 transition cursor-pointer ${
            isHidden
              ? "bg-slate-100 text-slate-500 hover:text-slate-800"
              : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          }`}
        >
          {isHidden ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          disabled={index === 0}
          onClick={onMoveUp}
          title={labels.moveUp}
          aria-label={labels.moveUp}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-35 cursor-pointer disabled:cursor-default"
        >
          <ArrowUp className="h-4 w-4" />
        </button>

        <button
          type="button"
          disabled={index === total - 1}
          onClick={onMoveDown}
          title={labels.moveDown}
          aria-label={labels.moveDown}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-35 cursor-pointer disabled:cursor-default"
        >
          <ArrowDown className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
