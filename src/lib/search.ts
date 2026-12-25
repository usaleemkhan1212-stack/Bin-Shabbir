/**
 * Search across the house.
 *
 * Nine fragrances, so this searches the editorial record directly: names,
 * meanings, taglines, collections, every documented note and the story.
 */

import { getCollectionById } from "~/data/fragrances";
import { NOTES, type NoteId } from "~/data/notes";
import type { CatalogEntry } from "~/lib/catalog";

export type Scored = { entry: CatalogEntry; score: number; matchedOn: string[] };

export function searchCatalog(entries: CatalogEntry[], term: string): Scored[] {
  const needle = term.trim().toLowerCase();
  if (!needle) return [];

  const results: Scored[] = [];

  for (const entry of entries) {
    const { fragrance } = entry;
    const collection = getCollectionById(fragrance.collection);
    const matchedOn: string[] = [];
    let score = 0;

    if (fragrance.name.toLowerCase().includes(needle)) {
      score += 10;
      matchedOn.push("name");
    }
    if (fragrance.meaning.toLowerCase().includes(needle)) {
      score += 6;
      matchedOn.push("meaning");
    }
    if (fragrance.tagline.toLowerCase().includes(needle)) {
      score += 4;
      matchedOn.push("tagline");
    }
    if (
      collection.navLabel.toLowerCase().includes(needle) ||
      collection.label.toLowerCase().includes(needle)
    ) {
      score += 3;
      matchedOn.push("collection");
    }

    const noteHits = fragrance.notes.filter((note) => {
      const name = NOTES[note.id as NoteId]?.name.toLowerCase() ?? "";
      return name.includes(needle) || note.phrasing.toLowerCase().includes(needle);
    });
    if (noteHits.length > 0) {
      score += 5 * noteHits.length;
      matchedOn.push(noteHits.map((note) => NOTES[note.id as NoteId]?.name ?? note.id).join(", "));
    }

    if (fragrance.story.toLowerCase().includes(needle)) {
      score += 1;
      matchedOn.push("story");
    }

    if (score > 0) results.push({ entry, score, matchedOn });
  }

  return results.sort(
    (a, b) => b.score - a.score || a.entry.fragrance.number - b.entry.fragrance.number,
  );
}
