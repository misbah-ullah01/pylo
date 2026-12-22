"use client";

import React, { useId } from "react";

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
}

export function Tabs({
  items,
  activeId,
  onChange,
  ariaLabel,
  className = "",
}: TabsProps) {
  const baseId = useId();
  const activeItem = items.find((t) => t.id === activeId) ?? items[0];

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = items[(index + 1) % items.length];
      onChange(next.id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = items[(index - 1 + items.length) % items.length];
      onChange(prev.id);
    }
  };

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-wrap gap-2 p-1.5 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline"
      >
        {items.map((item, idx) => {
          const selected = item.id === activeItem.id;
          return (
            <button
              key={item.id}
              id={`${baseId}-tab-${item.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`flex-1 min-h-[44px] min-w-[44px] px-4 py-2 rounded-[var(--radius-sm)] font-display font-bold text-base transition-colors cursor-pointer ${
                selected
                  ? "bg-primary text-primary-fg border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
                  : "bg-transparent text-ink hover:bg-surface border-2 border-transparent"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        id={`${baseId}-panel-${activeItem.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${activeItem.id}`}
        className="mt-4"
      >
        {activeItem.content}
      </div>
    </div>
  );
}
