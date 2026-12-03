import { languageForLocale, type Locale } from "./i18n";
import { href } from "./nav";

export type SearchPage = {
  id: string;
  label: string;
  href: string;
  groupTitle: string;
  description: string;
  keywords: string[];
  text: string;
};

export function searchIndexHref(locale: Locale): string {
  return href(`/search/${languageForLocale(locale)}.json`);
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/ё/g, "е");
}

export function prepareSearchPages(pages: SearchPage[]) {
  return pages.map((page) => ({
    page,
    id: normalize(page.id),
    label: normalize(page.label),
    keywords: page.keywords.map(normalize),
    description: normalize(page.description),
    text: normalize(page.text),
  }));
}

type SearchEntry = ReturnType<typeof prepareSearchPages>[number];

function relevance(entry: SearchEntry, term: string): number {
  if (entry.id === term || entry.label === term) return 100;
  if (entry.id.startsWith(term) || entry.label.startsWith(term)) return 70;
  if (entry.id.includes(term) || entry.label.includes(term)) return 50;
  if (entry.keywords.some((keyword) => keyword.includes(term))) return 30;
  if (entry.description.includes(term)) return 20;
  return entry.text.includes(term) ? 10 : 0;
}

function excerpt(text: string, match: number, length: number): string {
  const start = Math.max(0, match - 32);
  const end = Math.min(text.length, Math.max(match + length, start + 140));
  return `${start > 0 ? "…" : ""}${text.slice(start, end).trim()}${end < text.length ? "…" : ""}`;
}

export function searchDocumentation(entries: SearchEntry[], query: string, locale: Locale) {
  const phrase = normalize(query.trim().replace(/\s+/g, " "));
  if (!phrase) {
    return entries.slice(0, 12).map(({ page }) => ({ ...page, snippet: page.description }));
  }

  const terms = [...new Set(phrase.split(" "))];
  const matches = entries.flatMap((entry) => {
    const scores = terms.map((term) => relevance(entry, term));
    if (scores.includes(0)) return [];

    const phraseScore = terms.length > 1 ? relevance(entry, phrase) : 0;
    const score =
      phraseScore + scores.reduce((sum, termScore) => sum + termScore, 0) / terms.length;
    const matchTerm = phraseScore === 10 ? phrase : terms.find((_, index) => scores[index] === 10);
    const snippet = matchTerm
      ? excerpt(entry.page.text, entry.text.indexOf(matchTerm), matchTerm.length)
      : entry.page.description;
    return [{ ...entry.page, score, snippet }];
  });

  return matches.sort(
    (a, b) => b.score - a.score || a.label.localeCompare(b.label, languageForLocale(locale)),
  );
}
