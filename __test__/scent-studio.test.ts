import assert from "node:assert/strict";

import { test } from "vitest";

import { FRAGRANCES } from "../src/data/fragrances.ts";
import { NOTES } from "../src/data/notes.ts";
import { STAGES, isComplete, recommend } from "../src/data/scent-studio.ts";

const DARK_EVENING = {
  feeling: "mysterious",
  world: "woods",
  occasion: "evening",
  trail: "unforgettably",
};

const BRIGHT_EVERYDAY = {
  feeling: "effortless",
  world: "citrus",
  occasion: "everyday",
  trail: "softly",
};

test("every note referenced by a fragrance exists in the shared vocabulary", () => {
  for (const fragrance of FRAGRANCES) {
    for (const note of fragrance.notes) {
      assert.ok(
        Object.hasOwn(NOTES, note.id),
        `${fragrance.name} references unknown note "${note.id}"`,
      );
    }
  }
});

test("each fragrance has notes at every stage of the pyramid", () => {
  for (const fragrance of FRAGRANCES) {
    for (const stage of ["top", "heart", "base"] as const) {
      assert.ok(
        fragrance.notes.some((note) => note.stage === stage),
        `${fragrance.name} has no ${stage} notes`,
      );
    }
  }
});

test("a completed studio run returns matches with reasons", () => {
  assert.equal(isComplete(DARK_EVENING), true);

  const matches = recommend(DARK_EVENING);
  assert.ok(matches.length > 0 && matches.length <= 3);

  for (const match of matches) {
    assert.ok(match.score > 0, `${match.fragrance.name} scored nothing but was returned`);
    assert.ok(match.reasons.length > 0, `${match.fragrance.name} has no reasons`);
  }
});

test("matches are ordered by score, strongest first", () => {
  const scores = recommend(DARK_EVENING).map((match) => match.score);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
});

test("the same answers always give the same result", () => {
  const first = recommend(DARK_EVENING).map((match) => match.fragrance.handle);
  const second = recommend(DARK_EVENING).map((match) => match.fragrance.handle);
  assert.deepEqual(first, second);
});

test("opposite answers recommend different fragrances", () => {
  const dark = recommend(DARK_EVENING).map((match) => match.fragrance.handle);
  const bright = recommend(BRIGHT_EVERYDAY).map((match) => match.fragrance.handle);

  assert.notDeepEqual(dark, bright);
  assert.equal(
    dark.some((handle) => bright.includes(handle)),
    false,
    "a dark evening and a bright everyday run should share no top match",
  );
});

test("a note reason names the stage the note actually sits in", () => {
  // Laila Majnu carries oud in the opening and leather in the base; a reason
  // must never place a base note in the opening.
  const match = recommend(DARK_EVENING).find(
    (candidate) => candidate.fragrance.handle === "laila-majnu",
  );
  assert.ok(match, "laila-majnu should match a dark evening run");

  const noteReason = match.reasons.find((reason) => reason.kind === "note");
  assert.ok(noteReason);
  assert.match(noteReason.text, /oud in the opening/);
  assert.match(noteReason.text, /leather(.*)in the base/);
});

test("no answers returns nothing rather than the whole catalogue", () => {
  assert.deepEqual(recommend({}), []);
  assert.equal(isComplete({}), false);
});

test("every studio option carries at least one weight", () => {
  for (const stage of STAGES) {
    for (const option of stage.options) {
      const weights = option.weights;
      const total =
        Object.keys(weights.moods ?? {}).length +
        Object.keys(weights.families ?? {}).length +
        Object.keys(weights.notes ?? {}).length;
      assert.ok(total > 0, `${stage.id}/${option.id} scores nothing`);
    }
  }
});

test("every note weight in the studio refers to a real note", () => {
  for (const stage of STAGES) {
    for (const option of stage.options) {
      for (const noteId of Object.keys(option.weights.notes ?? {})) {
        assert.ok(
          Object.hasOwn(NOTES, noteId),
          `${stage.id}/${option.id} weights unknown note "${noteId}"`,
        );
      }
    }
  }
});
