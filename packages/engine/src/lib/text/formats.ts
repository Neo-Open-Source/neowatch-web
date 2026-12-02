export const formatLabels: Record<string, string> = {
  TV: "ТВ-сериал",
  MOVIE: "Фильм",
  ONA: "ONA",
  OVA: "OVA",
  SPECIAL: "Спецвыпуск",
  SHORT_TV: "Мини-сериал",
  SHORT_MOVIE: "Короткометражка",
};

export function formatLabel(format: string | null, fallback: string): string {
  return format === null ? fallback : (formatLabels[format] ?? fallback);
}
