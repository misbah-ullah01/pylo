/** Links that look like buttons. One solid link per screen; the rest are plain. */
const base =
  "storybook-btn inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2 rounded-[var(--radius-md)] font-display font-bold";
export const linkSolid = `${base} bg-action text-action-fg hover:bg-action-hover`;
export const linkPlain = `${base} bg-surface text-ink`;
