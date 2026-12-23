/** Sidebar sections that are out of scope of the task and show a placeholder page. */
export const SECTIONS = ["clients", "billing", "reports", "utilities", "addons", "settings", "support"] as const;

export type SectionId = (typeof SECTIONS)[number];

export const isSection = (value: string): value is SectionId => (SECTIONS as readonly string[]).includes(value);
