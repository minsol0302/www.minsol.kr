"use client";

import { ReactNode } from "react";

export type TabKey = string;

export type TabItem = {
  key: TabKey;
  label: string;
  badge?: string | number;
  content: ReactNode;
};

export function Tabs({
  value,
  onChange,
  items,
}: {
  value: TabKey;
  onChange: (k: TabKey) => void;
  items: TabItem[];
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {items.map((t) => {
          const active = t.key === value;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => onChange(t.key)}
              className={[
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "bg-white/70 text-zinc-800 hover:bg-white dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10",
                "border border-zinc-200 dark:border-white/10",
              ].join(" ")}
            >
              <span>{t.label}</span>
              {t.badge !== undefined ? (
                <span
                  className={[
                    "rounded-full px-2 py-0.5 text-xs",
                    active
                      ? "bg-white/15 text-white dark:bg-zinc-900/10 dark:text-zinc-900"
                      : "bg-zinc-100 text-zinc-700 dark:bg-white/10 dark:text-zinc-200",
                  ].join(" ")}
                >
                  {t.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 dark:border-white/10 dark:bg-white/5">
        {items.find((t) => t.key === value)?.content ?? null}
      </div>
    </div>
  );
}

