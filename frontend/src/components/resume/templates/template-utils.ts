import type { DensityChoice, FontChoice, ResumeSectionKey } from "@/types/resume";

export function fontClass(font: FontChoice): string {
  if (font === "serif") return "font-[Georgia,Cambria,'Times_New_Roman',Times,serif]";
  if (font === "mono") return "font-mono";
  return "font-sans";
}

export function densityTokens(density: DensityChoice) {
  if (density === "compact") {
    return {
      pagePadding: "px-9 py-8",
      sectionGap: "space-y-3",
      itemGap: "space-y-2",
      bodyText: "text-[11px] leading-[1.4]",
      headingGap: "mb-1.5",
    };
  }
  if (density === "spacious") {
    return {
      pagePadding: "px-12 py-11",
      sectionGap: "space-y-5",
      itemGap: "space-y-3.5",
      bodyText: "text-[12px] leading-[1.58]",
      headingGap: "mb-2.5",
    };
  }
  return {
    pagePadding: "px-11 py-9",
    sectionGap: "space-y-4",
    itemGap: "space-y-2.5",
    bodyText: "text-[11.5px] leading-[1.48]",
    headingGap: "mb-2",
  };
}

export function getVisibleSections(
  order: ResumeSectionKey[],
  hidden: ResumeSectionKey[]
): ResumeSectionKey[] {
  const hiddenSet = new Set(hidden);
  return order.filter((k) => !hiddenSet.has(k));
}

export function formatDateRange(start: string, end: string, current?: boolean): string {
  if (!start && !end) return "";
  return `${start}${start ? " – " : ""}${current ? "Present" : end}`;
}
