import type { ComponentType, SVGProps } from "react";

export type IconType = ComponentType<SVGProps<SVGSVGElement>>;

/** Inclusive range of calendar days, `yyyy-MM-dd`. */
export interface DayRange {
  from: string;
  to: string;
}
